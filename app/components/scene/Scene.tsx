"use client";

import { Canvas } from "@react-three/fiber";
import { Bloom, EffectComposer, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import Block from "./Block";
import CameraRig from "./CameraRig";
import StudioEnvironment from "./StudioEnvironment";
import {
	BACKGROUND,
	BLOOM,
	CAMERA_FOV,
	KEY_LIGHT,
	RIM_LIGHT,
} from "./constants";

/**
 * The 3D canvas. `flat` turns off the renderer's own tone mapping, because the
 * scene renders into the effect composer first; the ToneMapping effect applies
 * ACES Filmic once, after bloom, so only HDR values above 1 bloom.
 */
export default function Scene() {
	return (
		<Canvas
			flat
			dpr={[1, 2]}
			camera={{ fov: CAMERA_FOV, near: 0.1, far: 100, position: [0, 0, 10] }}
			gl={{ antialias: false, powerPreference: "high-performance" }}>
			<color attach="background" args={[BACKGROUND]} />
			<CameraRig />
			<StudioEnvironment />

			<directionalLight
				position={RIM_LIGHT.position}
				intensity={RIM_LIGHT.intensity}
			/>
			<directionalLight
				position={KEY_LIGHT.position}
				intensity={KEY_LIGHT.intensityLit}
			/>

			<Block />

			<EffectComposer multisampling={4}>
				<Bloom
					mipmapBlur
					luminanceThreshold={BLOOM.threshold}
					radius={BLOOM.radius}
					intensity={BLOOM.strengthLit}
				/>
				<ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
			</EffectComposer>
		</Canvas>
	);
}
