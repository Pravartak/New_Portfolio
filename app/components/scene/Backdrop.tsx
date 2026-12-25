"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Color, MathUtils, type Mesh, type ShaderMaterial } from "three";
import { CAMERA_FOV, LIME } from "./constants";
import { intro } from "./introState";

/** Backdrop distance behind the block. */
const DEPTH = 14;

const vertexShader = /* glsl */ `
	varying vec2 vUv;
	void main() {
		vUv = uv;
		gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
	}
`;

// Near-black, with a soft round lime haze that comes up with the light flood.
const fragmentShader = /* glsl */ `
	varying vec2 vUv;
	uniform float uFlood, uAspect;
	uniform vec3 uColor;
	void main() {
		vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
		float r = length(p);
		vec3 base = vec3(0.004, 0.005, 0.006);
		vec3 haze = uColor * 0.05 * pow(smoothstep(0.9, 0.0, r), 1.7) * uFlood;
		gl_FragColor = vec4(base + haze, 1.0);
	}
`;

/** A plane far behind the block, sized every frame to fill the view. */
export default function Backdrop() {
	const mesh = useRef<Mesh>(null);
	const material = useRef<ShaderMaterial>(null);

	const uniforms = useMemo(
		() => ({
			uFlood: { value: 0 },
			uAspect: { value: 1 },
			uColor: { value: new Color(LIME) },
		}),
		[],
	);

	useFrame(({ camera, size }) => {
		const aspect = size.width / size.height;
		if (mesh.current) {
			const height =
				2 * Math.tan(MathUtils.degToRad(CAMERA_FOV / 2)) * (camera.position.z + DEPTH) * 1.3;
			mesh.current.scale.set(height * aspect, height, 1);
		}
		if (material.current) {
			material.current.uniforms.uFlood.value = intro.flood;
			material.current.uniforms.uAspect.value = aspect;
		}
	});

	return (
		<mesh ref={mesh} position={[0, 0, -DEPTH]}>
			<planeGeometry />
			<shaderMaterial
				ref={material}
				uniforms={uniforms}
				vertexShader={vertexShader}
				fragmentShader={fragmentShader}
				depthWrite={false}
			/>
		</mesh>
	);
}
