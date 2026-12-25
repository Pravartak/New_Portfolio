"use client";

import { button, useControls } from "leva";
import { replayIntro, seekIntro } from "./intro";

/**
 * Development-only leva panel: scrub the intro to any moment, or replay it.
 * Scene.tsx loads this only in development, so leva never ships.
 */
export default function IntroTuner() {
	useControls("Intro", {
		time: {
			value: 0,
			min: 0,
			max: 4.7,
			step: 0.01,
			onChange: (seconds: number, _path: string, context: { initial: boolean }) => {
				if (!context.initial) seekIntro(seconds);
			},
		},
		replay: button(() => replayIntro()),
	});

	return null;
}
