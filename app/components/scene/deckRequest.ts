import { goTo, isDeckBusy } from "./deckControl";
import { useDeckStore } from "./deckState";
import { skipIntro } from "./intro";
import { useIntroStore } from "./introState";

/**
 * Moves to block `index` as soon as the deck can, for keyboard focus landing
 * on a hidden link (ui/HiddenSections). Unlike goTo() it never drops the
 * request: it skips the intro if that is playing, and waits out a move in
 * progress. The latest request wins.
 */

let pending: number | null = null;
let frame = 0;

function tryMove() {
	frame = 0;
	if (pending === null) return;
	if (useIntroStore.getState().status !== "done" || isDeckBusy()) {
		frame = requestAnimationFrame(tryMove);
		return;
	}
	const to = pending;
	pending = null;
	if (to !== useDeckStore.getState().target) goTo(to);
}

export function requestGoTo(index: number) {
	pending = index;
	if (useIntroStore.getState().status === "playing") skipIntro();
	if (frame === 0) tryMove();
}
