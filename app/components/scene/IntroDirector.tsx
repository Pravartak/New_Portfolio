"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect } from "react";
import { MathUtils } from "three";
import {
	BLOOM,
	ENV_INTENSITY_LIT,
	ENV_INTENSITY_START,
	GLOW_PULSE,
	INTRO_RISE_FROM_Y,
	INTRO_ROTATION_X,
	NAME_GLOW_FULL,
	PARALLAX,
	REST_ROTATION_X,
	REST_ROTATION_Y,
} from "./constants";
import { beginIntro, prefersReducedMotion, resetIntro, showFinalState } from "./intro";
import { intro, live, useIntroStore } from "./introState";

/**
 * Starts the intro and, every frame before anything else draws, turns the
 * raw `intro` values into the shared `live` values: glow with its flicker
 * and pulse, bloom, reflections, and the hero pose with mouse parallax.
 */
export default function IntroDirector() {
	const nameReady = useIntroStore((state) => state.nameReady);

	useEffect(() => {
		if (prefersReducedMotion()) showFinalState();
		return resetIntro;
	}, []);

	useEffect(() => {
		if (nameReady) beginIntro();
	}, [nameReady]);

	// Negative priority: runs before the default (0) callbacks, and unlike a
	// positive one it doesn't take over rendering from the effect composer.
	useFrame(({ clock, pointer }, delta) => {
		const time = clock.elapsedTime;
		const still = useIntroStore.getState().reducedMotion;

		// Fast, uneven flicker while the name ignites, steady once lit.
		let flicker = 1;
		if (intro.ignite > 0 && intro.ignite < 1) {
			flicker =
				(Math.sin(time * 61) > -0.2 ? 1 : 0.2) *
				(0.55 + 0.45 * Math.abs(Math.sin(time * 23)));
		}
		const ignite = intro.ignite * flicker;
		const pulse = still ? 1 : 1 + GLOW_PULSE.amount * Math.sin(time * GLOW_PULSE.speed);

		live.glow = NAME_GLOW_FULL * ignite * pulse;
		live.bloom = MathUtils.lerp(BLOOM.strengthStart, BLOOM.strengthLit, ignite);
		live.env = MathUtils.lerp(ENV_INTENSITY_START, ENV_INTENSITY_LIT, intro.flood);

		// r3f's pointer has y up; the mockup's parallax uses y down.
		const ease = 1 - Math.exp(-PARALLAX.damping * delta);
		const targetX = still ? 0 : pointer.x;
		const targetY = still ? 0 : -pointer.y;
		live.pointerX += (targetX - live.pointerX) * ease;
		live.pointerY += (targetY - live.pointerY) * ease;

		live.heroY = (1 - intro.rise) * INTRO_RISE_FROM_Y;
		live.heroRotX =
			MathUtils.lerp(INTRO_ROTATION_X, REST_ROTATION_X, intro.stand) +
			live.pointerY * PARALLAX.x;
		live.heroRotY = REST_ROTATION_Y * intro.flood + live.pointerX * PARALLAX.y;
	}, -1);

	return null;
}
