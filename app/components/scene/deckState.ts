import { create } from "zustand";

/**
 * Deck values the scene reads every frame. Mutable on purpose, like `intro`:
 * GSAP tweens them and nothing re-renders.
 *
 * - current: deck position; block k sits at offset r = k − current.
 * - fade: canvas opacity, only below 1 during a reduced-motion move.
 * - spin: extra knob turn from raw wheel and drag input, in radians.
 * - travel: 0 at rest, rising to 1 mid-turn and back; the camera eases back with it.
 * - direction: +1 while turning forward, −1 while turning back.
 */
export const deck = {
	current: 0,
	fade: 1,
	spin: 0,
	travel: 0,
	direction: 1,
};

interface DeckStore {
	/** The block the deck is at or moving to (side dots, scroll hint). */
	target: number;
}

export const useDeckStore = create<DeckStore>(() => ({ target: 0 }));
