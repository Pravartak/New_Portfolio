"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
	AdditiveBlending,
	BufferAttribute,
	BufferGeometry,
	Color,
	Euler,
	MathUtils,
	type ShaderMaterial,
	Vector3,
} from "three";
import {
	BLOCK_SIZES,
	CAMERA_FOV,
	INTRO_ROTATION_X,
	LIME,
	PHONE_MAX_WIDTH,
	SPLASH,
} from "./constants";
import { impactPoint } from "./impactPoint";
import { SPLASH_SECONDS } from "./intro";
import { intro } from "./introState";
import { useBlockMode } from "./useBlockMode";

// Each particle flies from the impact point along its own velocity, falls
// under gravity and shrinks out over 1.1s; all the motion is in the shader.
const vertexShader = /* glsl */ `
	attribute vec3 aVel;
	attribute float aSeed;
	uniform float uAge, uSize, uScale;
	uniform vec3 uOrigin;
	varying float vLife;
	void main() {
		float age = max(uAge - aSeed * 0.06, 0.0);
		float life = uAge <= 0.0 ? 0.0 : 1.0 - clamp(age / 1.1, 0.0, 1.0);
		vec3 p = uOrigin + aVel * age + vec3(0.0, -6.5, 0.0) * age * age * 0.5;
		vec4 mv = modelViewMatrix * vec4(p, 1.0);
		gl_Position = projectionMatrix * mv;
		gl_PointSize = uSize * (0.5 + aSeed) * life * uScale / -mv.z;
		vLife = life;
	}
`;

const fragmentShader = /* glsl */ `
	uniform vec3 uColor;
	varying float vLife;
	void main() {
		float d = length(gl_PointCoord - 0.5);
		float a = smoothstep(0.5, 0.12, d) * vLife;
		if (a < 0.01) discard;
		gl_FragColor = vec4(uColor * 2.4, a);
	}
`;

/**
 * Random velocities: mostly out of the face (which is tilted back during the
 * intro), spread sideways, with an upward kick.
 */
function splashGeometry(count: number) {
	const normal = new Vector3(0, 0, 1).applyEuler(new Euler(INTRO_ROTATION_X, 0, 0));
	const across = new Vector3(1, 0, 0);
	const up = new Vector3().crossVectors(normal, across).normalize();
	const velocity = new Float32Array(count * 3);
	const seed = new Float32Array(count);
	const v = new Vector3();

	for (let i = 0; i < count; i++) {
		v.copy(normal)
			.multiplyScalar(0.8 + Math.random() * 2.2)
			.addScaledVector(across, (Math.random() - 0.5) * 3.4)
			.addScaledVector(up, (Math.random() - 0.5) * 3.4);
		v.y += 0.6 + Math.random() * 1.4;
		v.toArray(velocity, i * 3);
		seed[i] = Math.random();
	}

	const geometry = new BufferGeometry();
	geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
	geometry.setAttribute("aVel", new BufferAttribute(velocity, 3));
	geometry.setAttribute("aSeed", new BufferAttribute(seed, 1));
	return geometry;
}

const origin = new Vector3();

/** Lime particles bursting from the impact point, as GPU points. */
export default function Splash() {
	const mode = useBlockMode();
	const width = useThree((state) => state.size.width);
	const height = useThree((state) => state.size.height);
	const dpr = useThree((state) => state.viewport.dpr);
	const material = useRef<ShaderMaterial>(null);

	const count = width < PHONE_MAX_WIDTH ? SPLASH.countPhone : SPLASH.countDesktop;
	const geometry = useMemo(() => splashGeometry(count), [count]);
	useEffect(() => () => geometry.dispose(), [geometry]);

	const uniforms = useMemo(
		() => ({
			uAge: { value: -1 },
			uOrigin: { value: new Vector3() },
			uSize: { value: SPLASH.size },
			uScale: { value: 800 },
			uColor: { value: new Color(LIME) },
		}),
		[],
	);

	useFrame(() => {
		if (!material.current) return;
		const u = material.current.uniforms;
		u.uAge.value = intro.splash;
		// Pixels per scene unit at distance 1, so points shrink with depth.
		u.uScale.value = (height * dpr) / (2 * Math.tan(MathUtils.degToRad(CAMERA_FOV / 2)));
		impactPoint(BLOCK_SIZES[mode], origin);
		u.uOrigin.value.copy(origin);
		material.current.visible = intro.splash > 0 && intro.splash < SPLASH_SECONDS;
	});

	return (
		<points geometry={geometry} frustumCulled={false}>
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
