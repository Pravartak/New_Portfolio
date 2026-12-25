"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
	AdditiveBlending,
	BufferAttribute,
	BufferGeometry,
	Color,
	MathUtils,
	type Points,
	type ShaderMaterial,
} from "three";
import { BLOCK_SIZES, CAMERA_FOV, DUST, LIME, PHONE_MAX_WIDTH, RING } from "./constants";
import { deck } from "./deckState";
import { intro, live } from "./introState";
import { useBlockMode } from "./useBlockMode";

// Each speck rises slowly, wraps around at the top, sways and twinkles. uShift
// slides the whole field sideways as the ring turns, wrapping at the sides.
const vertexShader = /* glsl */ `
	attribute vec3 aSeed;
	uniform float uTime, uFlood, uScale, uShift;
	varying float vAlpha;
	varying float vMix;
	void main() {
		vec3 p = position;
		p.y = mod(p.y + 4.0 + uTime * (0.05 + aSeed.x * 0.1), 9.5) - 4.0;
		p.x = mod(p.x + uShift + 10.0, 20.0) - 10.0;
		p.x += sin(uTime * 0.25 + aSeed.y * 6.283) * 0.35;
		vec4 mv = modelViewMatrix * vec4(p, 1.0);
		gl_Position = projectionMatrix * mv;
		gl_PointSize = (0.018 + aSeed.z * 0.05) * uScale / -mv.z;
		float twinkle = sin(uTime * (0.8 + aSeed.x * 1.8) + aSeed.y * 40.0);
		vAlpha = (0.3 + 0.7 * twinkle * twinkle) * (0.18 + 0.82 * uFlood) * 0.55;
		vMix = aSeed.y;
	}
`;

// About a third white, the rest lime.
const fragmentShader = /* glsl */ `
	uniform vec3 uLime;
	varying float vAlpha;
	varying float vMix;
	void main() {
		float d = length(gl_PointCoord - 0.5);
		float a = smoothstep(0.5, 0.0, d) * vAlpha;
		if (a < 0.004) discard;
		gl_FragColor = vec4(mix(vec3(0.85), uLime, step(0.35, vMix)), a);
	}
`;

/** Random specks in a box behind the block (z −13 to −0.8), so none cross its text. */
function dustGeometry(count: number) {
	const position = new Float32Array(count * 3);
	const seed = new Float32Array(count * 3);
	for (let i = 0; i < count; i++) {
		position.set(
			[(Math.random() - 0.5) * 20, Math.random() * 9.5 - 4, -13 + Math.random() * 12.2],
			i * 3,
		);
		seed.set([Math.random(), Math.random(), Math.random()], i * 3);
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute("position", new BufferAttribute(position, 3));
	geometry.setAttribute("aSeed", new BufferAttribute(seed, 3));
	return geometry;
}

/** Drifting dust that fills the space, brightens with the flood and shifts with the mouse and the ring. */
export default function Dust() {
	const width = useThree((state) => state.size.width);
	const block = BLOCK_SIZES[useBlockMode()];
	const points = useRef<Points>(null);
	const material = useRef<ShaderMaterial>(null);

	const count = width < PHONE_MAX_WIDTH ? DUST.countPhone : DUST.countDesktop;
	const geometry = useMemo(() => dustGeometry(count), [count]);
	useEffect(() => () => geometry.dispose(), [geometry]);

	const uniforms = useMemo(
		() => ({
			uTime: { value: 0 },
			uFlood: { value: 0 },
			uScale: { value: 800 },
			uShift: { value: 0 },
			uLime: { value: new Color(LIME) },
		}),
		[],
	);

	useFrame(({ clock, size, viewport }) => {
		if (material.current) {
			const u = material.current.uniforms;
			u.uTime.value = clock.elapsedTime;
			u.uFlood.value = intro.flood;
			u.uShift.value = -deck.current * block.w * RING.spacingPerWidth * RING.dustParallax;
			u.uScale.value =
				(size.height * viewport.dpr) / (2 * Math.tan(MathUtils.degToRad(CAMERA_FOV / 2)));
		}
		points.current?.position.set(-live.pointerX * 0.35, live.pointerY * 0.2, 0);
	});

	return (
		<points ref={points} geometry={geometry} frustumCulled={false}>
			<shaderMaterial
				ref={material}
				uniforms={uniforms}
				vertexShader={vertexShader}
				fragmentShader={fragmentShader}
				transparent
				depthWrite={false}
				blending={AdditiveBlending}
			/>
		</points>
	);
}
