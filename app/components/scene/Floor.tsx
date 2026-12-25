"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, Color, type ShaderMaterial } from "three";
import { ringAngle, ringFor } from "./blockPose";
import { BLOCK_SIZES, FLOOR_BELOW, LIME, NAME_GLOW_FULL } from "./constants";
import { intro, live } from "./introState";
import { useBlockMode } from "./useBlockMode";

const vertexShader = /* glsl */ `
	varying vec3 vWorld;
	void main() {
		vec4 world = modelMatrix * vec4(position, 1.0);
		vWorld = world.xyz;
		gl_Position = projectionMatrix * viewMatrix * world;
	}
`;

// Thin lime grid lines every 0.7 units, fading with distance and rising with
// the flood, plus a pool of light under the front block that follows the glow.
// The grid turns with the ring (uAngle around the ring centre), so the floor
// moves with the blocks; the fade and the pool stay put.
const fragmentShader = /* glsl */ `
	varying vec3 vWorld;
	uniform float uFlood, uGlow, uAngle, uCenterZ;
	uniform vec3 uLime;
	void main() {
		vec2 c = vec2(0.0, uCenterZ);
		vec2 d = vWorld.xz - c;
		float s = sin(uAngle), k = cos(uAngle);
		vec2 q = (vec2(k * d.x - s * d.y, s * d.x + k * d.y) + c) / 0.7;
		vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q);
		float line = 1.0 - min(min(g.x, g.y), 1.0);
		float fade = smoothstep(15.0, 1.5, length(vWorld.xz - vec2(0.0, -2.0)));
		float pool = smoothstep(3.2, 0.0, length((vWorld.xz - vec2(0.0, 0.2)) * vec2(0.8, 1.3)));
		vec3 col = uLime * line * 0.045 * fade * (0.2 + 0.8 * uFlood)
			+ uLime * pool * pool * 0.1 * uGlow * (0.6 + line * 0.8);
		gl_FragColor = vec4(col, 1.0);
	}
`;

/** The grid floor below the ring (additive, so it only ever adds light). */
export default function Floor() {
	const size = BLOCK_SIZES[useBlockMode()];
	const material = useRef<ShaderMaterial>(null);

	const uniforms = useMemo(
		() => ({
			uFlood: { value: 0 },
			uGlow: { value: 0 },
			uAngle: { value: 0 },
			uCenterZ: { value: 0 },
			uLime: { value: new Color(LIME) },
		}),
		[],
	);

	useFrame(() => {
		if (!material.current) return;
		material.current.uniforms.uFlood.value = intro.flood;
		material.current.uniforms.uGlow.value = live.glow / NAME_GLOW_FULL;
		material.current.uniforms.uAngle.value = ringAngle(size);
		material.current.uniforms.uCenterZ.value = -ringFor(size).radius;
	});

	return (
		<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -size.h / 2 - FLOOR_BELOW, 0]}>
			<planeGeometry args={[60, 60]} />
			<shaderMaterial
				ref={material}
				uniforms={uniforms}
				vertexShader={vertexShader}
				fragmentShader={fragmentShader}
				transparent
				depthWrite={false}
				blending={AdditiveBlending}
			/>
		</mesh>
	);
}
