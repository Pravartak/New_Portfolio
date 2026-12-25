"use client";

import { useControls } from "leva";
import { NAME_FILL_FULL, NAME_GLOW_FULL } from "./constants";
import { nameState } from "./nameState";

/**
 * Development-only leva sliders for the engraved name. Scene.tsx loads this
 * only in development, so leva never ships in the production bundle.
 */
export default function NameTuner() {
	useControls("Name", {
		fill: {
			value: nameState.fill,
			min: 0,
			max: NAME_FILL_FULL,
			step: 0.01,
			onChange: (value: number) => {
				nameState.fill = value;
			},
		},
		glow: {
			value: nameState.glow,
			min: 0,
			max: NAME_GLOW_FULL,
			step: 0.01,
			onChange: (value: number) => {
				nameState.glow = value;
			},
		},
	});

	return null;
}
