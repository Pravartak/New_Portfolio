import gsap from "gsap";
import { sections } from "@/app/content/site";
import { DECK } from "./constants";
import { deck, useDeckStore } from "./deckState";
import { useIntroStore } from "./introState";

/**
 * The deck controller: moves between blocks, one move at a time, and keeps
 * the URL hash in step. Input comes from deckInput.ts, the side dots and the
 * knob; they all go through goTo().
 */

let move: gsap.core.Animation | null = null;
let lockedUntil = 0;

const last = sections.length - 1;

/** True during a move and for DECK.lockSeconds after it. */
export function isDeckBusy() {
	return move !== null || performance.now() < lockedUntil;
}

/** Index of the section in the URL hash, or -1. */
export function sectionFromHash() {
	const id = window.location.hash.slice(1);
	return id ? sections.findIndex((section) => section.id === id) : -1;
}

function writeHash(index: number) {
	const { pathname, search } = window.location;
	const id = sections[index].id;
	window.history.replaceState(null, "", id ? `#${id}` : pathname + search);
}

/** Moves to block `index`. Ignored before the intro ends and while busy. */
export function goTo(index: number) {
	const to = Math.max(0, Math.min(last, index));
	const intro = useIntroStore.getState();
	if (intro.status !== "done" || to === useDeckStore.getState().target || isDeckBusy()) return;

	const settle = () => {
		move = null;
		lockedUntil = performance.now() + DECK.lockSeconds * 1000;
	};

	if (intro.reducedMotion) {
		const half = DECK.reducedSeconds / 2;
		move = gsap
			.timeline({ onComplete: settle })
			.to(deck, { fade: 0, duration: half, ease: "none" })
			.set(deck, { current: to })
			.to(deck, { fade: 1, duration: half, ease: "none" });
	} else {
		const blocks = Math.abs(to - deck.current);
		const duration = DECK.moveSeconds + DECK.extraPerBlock * Math.max(0, blocks - 1);
		deck.direction = to > deck.current ? 1 : -1;
		move = gsap
			.timeline({ onComplete: settle })
			.to(deck, { current: to, duration, ease: "power2.inOut" }, 0)
			.to(deck, { travel: 1, duration: duration / 2, ease: "sine.inOut" }, 0)
			.to(deck, { travel: 0, duration: duration / 2, ease: "sine.inOut" }, duration / 2);
	}

	useDeckStore.setState({ target: to });
	writeHash(to);
}

/** One block forward (+1) or back (−1) from where the deck is heading. */
export function step(direction: 1 | -1) {
	goTo(useDeckStore.getState().target + direction);
}

/** Opens block `index` with no move, for a URL that already has a hash. */
export function jumpTo(index: number) {
	move?.kill();
	move = null;
	deck.current = index;
	deck.fade = 1;
	deck.travel = 0;
	useDeckStore.setState({ target: index });
}

/** Back to the hero with no move; `clearHash` also drops the hash from the URL. */
export function resetDeck(clearHash: boolean) {
	jumpTo(0);
	lockedUntil = 0;
	if (clearHash) writeHash(0);
}
