"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import dynamic from "next/dynamic";
import { useState } from "react";
import Backdrop from "./Backdrop";
import CameraRig from "./CameraRig";
import Deck from "./Deck";
import Dust from "./Dust";
import Effects from "./Effects";
import Floor from "./Floor";
import IntroDirector from "./IntroDirector";
import Lights from "./Lights";
import StudioEnvironment from "./StudioEnvironment";
import { BACKGROUND, CAMERA_FOV, DPR } from "./constants";

// Intro scrubber in development only. NODE_ENV is replaced at build time, so
// the production build drops this branch and never bundles leva.
const IntroTuner =
	process.env.NODE_ENV === "development"
		? dynamic(() => import("./IntroTuner"), { ssr: false })
		: () => null;

/**
 * The 3D canvas. `flat` turns off the renderer's own tone mapping, because the
 * scene renders into the effect composer first; the ToneMapping effect in
 * Effects applies ACES Filmic once, after bloom, so only HDR values above 1
 * bloom.
 *
 * PerformanceMonitor lowers the pixel-ratio cap once if the frame rate stays
 * low (more than 75% of 2.5 seconds under 40 fps on a 60 Hz screen). It never
 * raises it again, because every change reallocates the composer's buffers.
 */
export default function Scene() {
	const [maxDpr, setMaxDpr] = useState<number>(DPR.max);

	return (
		<>
			<IntroTuner />
			<Canvas
				flat
				dpr={[1, maxDpr]}
				camera={{ fov: CAMERA_FOV, near: 0.1, far: 100, position: [0, 0, 10] }}
				gl={{ antialias: false, powerPreference: "high-performance" }}>
				<PerformanceMonitor onDecline={() => setMaxDpr(DPR.lowFps)} />
				<color attach="background" args={[BACKGROUND]} />
				<IntroDirector />
				<CameraRig />
				<StudioEnvironment />
				<Lights />

				<Backdrop />
				<Floor />
				<Dust />
				<Deck />
				<Effects />
			</Canvas>
		</>
	);
}
