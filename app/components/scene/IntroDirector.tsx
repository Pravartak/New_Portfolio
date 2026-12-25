"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { MathUtils } from "three";
import {
	BLOOM,
	ENV_INTENSITY_LIT,
	ENV_INTENSITY_START,
	GLOW_PULSE,
	NAME_GLOW_FULL,
	PARALLAX,
} from "./constants";
import { jumpTo, resetDeck, sectionFromHash } from "./deckControl";
import { beginIntro, prefersReducedMotion, resetIntro, showFinalState } from "./intro";
import { intro, live, useIntroStore } from "./introState";

/**
 * Starts the intro and, every frame before anything else draws, turns the
 * raw `intro` values into the shared `live` values: glow with its flicker
 * and pulse, bloom, reflections and the smoothed pointer. It also hands the
 * UI fade to the page as the CSS variable --ui.
 */
export default function IntroDirector() {
	const nameReady = useIntroStore((state) => state.nameReady);
	// Only a mouse tilts the blocks. A touch leaves r3f's pointer wherever the
	// finger lifted (usually an edge after a swipe), which would keep the block
	// turned, so touch and pen input ease the tilt back to straight.
	const mouseActive = useRef(false);

	useEffect(() => {
		const onPointer = (event: PointerEvent) => {
			mouseActive.current = event.pointerType === "mouse";
		};
		window.addEventListener("pointermove", onPointer, { passive: true });
		window.addEventListener("pointerdown", onPointer, { passive: true });
		return () => {
			window.removeEventListener("pointermove", onPointer);
			window.removeEventListener("pointerdown", onPointer);
		};
	}, []);

	useEffect(() => {
		// A URL with a block's hash opens that block with no intro, as does
		// reduced motion (on the hero, unless the hash says otherwise).
		const fromHash = sectionFromHash();
		const reduced = prefersReducedMotion();
		if (fromHash > 0) jumpTo(fromHash);
		if (fromHash > 0 || reduced) showFinalState(reduced);
		return () => {
			resetIntro();
			resetDeck(false);
		};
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
		const follow = !still && mouseActive.current;
		const targetX = follow ? pointer.x : 0;
		const targetY = follow ? -pointer.y : 0;
		live.pointerX += (targetX - live.pointerX) * ease;
		live.pointerY += (targetY - live.pointerY) * ease;

		const ui = intro.ui.toFixed(3);
		const root = document.documentElement.style;
		if (root.getPropertyValue("--ui") !== ui) root.setProperty("--ui", ui);
	}, -1);

	return null;
}
