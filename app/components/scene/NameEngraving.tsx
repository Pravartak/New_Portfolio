"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { Color, type PointLight, type ShaderMaterial, Vector2 } from "three";
import {
	BLOCK_SIZES,
	ENV_INTENSITY_START,
	GLOW_LIGHT,
	LIME,
	NAME_LINES,
} from "./constants";
import { intro, live, useIntroStore } from "./introState";
import { nameTexture } from "./nameTexture";
import { useBlockMode } from "./useBlockMode";

const vertexShader = /* glsl */ `
	varying vec2 vUv;
	void main() {
		vUv = uv;
		gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
	}
`;

// Engraved letters are near-black grooves: the edge facing down catches a thin
// shine (stronger once the room lights up). Liquid spreads out from the impact
// point with a wobbly, moving edge, and glows lime; values above 1 bloom.
const fragmentShader = /* glsl */ `
	varying vec2 vUv;
	uniform sampler2D map;
	uniform float uFill, uGlow, uEnv, uTime;
	uniform vec2 uSize, uOffset, uImpact, uTexel;
	uniform vec3 uLime;

	void main() {
		float a = texture2D(map, vUv).a;
		if (a < 0.01) discard;

		float aBelow = texture2D(map, vUv - vec2(0.0, uTexel.y * 7.0)).a;
		float shine = clamp(a - aBelow, 0.0, 1.0);
		vec3 engraved = vec3(0.002) + shine * vec3(0.07) * (0.35 + uEnv);

		vec2 facePos = (vUv - 0.5) * uSize + uOffset;
		vec2 fromImpact = facePos - uImpact;
		float angle = atan(fromImpact.y, fromImpact.x);
		float wobble = sin(angle * 7.0 + uTime * 2.0) * 0.05
			+ sin(facePos.x * 11.0 - uTime * 3.0) * 0.03;
		// Clamped at 0 so the wobble can't dip below the impact point and show
		// a speck of liquid while uFill is still 0.
		float dist = max(length(fromImpact) + wobble, 0.0);
		float fill = 1.0 - smoothstep(uFill - 0.12, uFill, dist);

		float shimmer = 0.9 + 0.1 * sin(uTime * 5.0 + facePos.x * 6.0 + facePos.y * 4.0);
		vec3 liquid = uLime * (0.2 + uGlow * 0.95) * shimmer;

		gl_FragColor = vec4(mix(engraved, liquid, fill), a);
	}
`;

/** Font loading never holds the name back longer than this. */
const FONT_TIMEOUT_MS = 2500;

/**
 * The name engraved into the block's front face, as a child of the block.
 * Reads fill, glow and reflection strength from the intro state every frame,
 * and drives the lime glow light from the same glow value. Marks the intro
 * store `nameReady` once the texture is drawn, which starts the intro.
 */
export default function NameEngraving() {
	const mode = useBlockMode();
	const size = BLOCK_SIZES[mode];
	const anisotropy = useThree((state) => state.gl.capabilities.getMaxAnisotropy());
	const material = useRef<ShaderMaterial>(null);
	const glowLight = useRef<PointLight>(null);

	const [name, setName] = useState<ReturnType<typeof nameTexture> | null>(null);

	// Draw the texture once Space Grotesk is ready, so the canvas doesn't fall
	// back to a system font. next/font exposes the real family name through the
	// CSS variable set on <html> in layout.tsx.
	useEffect(() => {
		let cancelled = false;
		let made: ReturnType<typeof nameTexture> | null = null;
		const family =
			getComputedStyle(document.documentElement)
				.getPropertyValue("--font-space-grotesk")
				.trim() || "system-ui, sans-serif";

		Promise.race([
			document.fonts.load(`700 200px ${family}`),
			new Promise((resolve) => setTimeout(resolve, FONT_TIMEOUT_MS)),
		])
			.catch(() => {})
			.finally(() => {
				if (cancelled) return;
				made = nameTexture(NAME_LINES[mode], mode, family, anisotropy);
				setName(made);
				useIntroStore.setState({ nameReady: true });
			});

		return () => {
			cancelled = true;
			made?.texture.dispose();
		};
	}, [mode, anisotropy]);

	const planeWidth = size.w * size.nameW;
	const planeHeight = name ? planeWidth * (name.height / name.width) : 0;

	const uniforms = useMemo(
		() => ({
			map: { value: name?.texture ?? null },
			uFill: { value: 0 },
			uGlow: { value: 0 },
			uEnv: { value: ENV_INTENSITY_START },
			uTime: { value: 0 },
			uSize: { value: new Vector2(planeWidth, planeHeight) },
			uOffset: { value: new Vector2(0, size.nameY) },
			uImpact: { value: new Vector2(...size.impact) },
			uTexel: { value: new Vector2(1 / (name?.width ?? 1), 1 / (name?.height ?? 1)) },
			uLime: { value: new Color(LIME) },
		}),
		[name, planeWidth, planeHeight, size],
	);

	useFrame(({ clock }) => {
		if (material.current) {
			const u = material.current.uniforms;
			u.uFill.value = intro.fill;
			u.uGlow.value = live.glow;
			u.uEnv.value = live.env;
			u.uTime.value = clock.elapsedTime;
		}
		if (glowLight.current) {
			glowLight.current.intensity = live.glow * GLOW_LIGHT.perGlow;
		}
	});

	return (
		<>
			{name && (
				// Keyed so a new texture or layout gets a fresh material: three keeps
				// the uniforms object a material was compiled with.
				<mesh
					key={`${mode}-${name.texture.uuid}`}
					position={[0, size.nameY, size.d / 2 + 0.004]}
					renderOrder={2}>
					<planeGeometry args={[planeWidth, planeHeight]} />
					<shaderMaterial
						ref={material}
						uniforms={uniforms}
						vertexShader={vertexShader}
						fragmentShader={fragmentShader}
						transparent
						depthWrite={false}
					/>
				</mesh>
			)}
			<pointLight
				ref={glowLight}
				color={LIME}
				intensity={0}
				distance={GLOW_LIGHT.distance}
				decay={GLOW_LIGHT.decay}
				position={[0, size.h / 2 + 1.5, size.d / 2 + 1]}
			/>
		</>
	);
}
