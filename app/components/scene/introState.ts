import { create } from "zustand";
import {
	BLOOM,
	ENV_INTENSITY_START,
	INTRO_CAMERA_PULLBACK,
	INTRO_RISE_FROM_Y,
	INTRO_ROTATION_X,
} from "./constants";

/**
 * Raw intro progress, tweened by the GSAP timeline in intro.ts.
 *
 * Plain mutable objects on purpose: the scene reads them in useFrame, and
 * changing them doesn't re-render React. Each value is 0 → 1 unless noted.
 *
 * - rise: block comes up from below.
 * - drop: the drop's fall; it's in the air while 0 < drop < 1.
 * - splash: seconds since impact (splash particles and ripple rings).
 * - fill: liquid radius in scene units, 0 → NAME_FILL_FULL.
 * - ignite: the name lighting up; IntroDirector adds the flicker.
 * - flood: room light coming up (reflections, key light, haze).
 * - stand: block turning from face-up to facing the viewer.
 * - ui, deckIn: page UI fade and deck slide-in, for the deck phase.
 * - camMul: camera distance multiplier, INTRO_CAMERA_PULLBACK → 1.
 */
export const intro = {
	rise: 0,
	drop: 0,
	splash: 0,
	fill: 0,
	ignite: 0,
	flood: 0,
	stand: 0,
	ui: 0,
	deckIn: 0,
	camMul: INTRO_CAMERA_PULLBACK,
};

/**
 * Values IntroDirector works out every frame from `intro`, the clock and the
 * pointer, so every component reads the same numbers.
 */
export const live = {
	/** Name glow, with flicker while igniting and the pulse after. */
	glow: 0,
	/** Bloom strength. */
	bloom: BLOOM.strengthStart as number,
	/** envMapIntensity of the block, and the engraving's shine. */
	env: ENV_INTENSITY_START,
	/** Hero block pose, including mouse parallax. */
	heroY: INTRO_RISE_FROM_Y,
	heroRotX: INTRO_ROTATION_X,
	heroRotY: 0,
	/** Smoothed pointer, -1..1, y down. */
	pointerX: 0,
	pointerY: 0,
};

export type IntroStatus = "waiting" | "playing" | "done";

interface IntroStore {
	/** waiting: before the name texture is ready; done: final state reached. */
	status: IntroStatus;
	/** True when prefers-reduced-motion skipped the intro. */
	reducedMotion: boolean;
	/** Set by NameEngraving once its texture is drawn in the real font. */
	nameReady: boolean;
}

/** The little intro state React components do re-render for. */
export const useIntroStore = create<IntroStore>(() => ({
	status: "waiting",
	reducedMotion: false,
	nameReady: false,
}));
