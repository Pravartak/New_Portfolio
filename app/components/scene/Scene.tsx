"use client";

import { Canvas } from "@react-three/fiber";
import dynamic from "next/dynamic";
import Backdrop from "./Backdrop";
import Block from "./Block";
import CameraRig from "./CameraRig";
import Dust from "./Dust";
import Effects from "./Effects";
import Floor from "./Floor";
import IntroDirector from "./IntroDirector";
import Lights from "./Lights";
import StudioEnvironment from "./StudioEnvironment";
import { BACKGROUND, CAMERA_FOV } from "./constants";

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
 */
export default function Scene() {
	return (
		<>
			<IntroTuner />
			<Canvas
				flat
				dpr={[1, 2]}
				camera={{ fov: CAMERA_FOV, near: 0.1, far: 100, position: [0, 0, 10] }}
				gl={{ antialias: false, powerPreference: "high-performance" }}>
				<color attach="background" args={[BACKGROUND]} />
				<IntroDirector />
				<CameraRig />
				<StudioEnvironment />
				<Lights />

				<Backdrop />
				<Floor />
				<Dust />
				<Block />
				<Effects />
			</Canvas>
		</>
	);
}
