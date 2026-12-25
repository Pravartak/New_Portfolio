"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { DirectionalLight } from "three";
import { KEY_LIGHT, RIM_LIGHT } from "./constants";
import { intro } from "./introState";

/**
 * The rim light is always on, so the block's edges read in the dark; the key
 * light comes up with the intro's light flood.
 */
export default function Lights() {
	const key = useRef<DirectionalLight>(null);

	useFrame(() => {
		if (key.current) key.current.intensity = KEY_LIGHT.intensityLit * intro.flood;
	});

	return (
		<>
			<directionalLight position={RIM_LIGHT.position} intensity={RIM_LIGHT.intensity} />
			<directionalLight ref={key} position={KEY_LIGHT.position} intensity={0} />
		</>
	);
}
