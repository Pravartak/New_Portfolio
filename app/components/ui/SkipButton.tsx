"use client";

import { replayIntro, skipIntro } from "../scene/intro";
import { useIntroStore } from "../scene/introState";

/**
 * "Skip intro" while it plays, "Replay intro" after. Any other input skips
 * too (see deckInput.ts); `data-intro-control` keeps this button's own press
 * from skipping and then replaying. Hidden under reduced motion, where there
 * is no intro.
 */
export default function SkipButton() {
	const status = useIntroStore((state) => state.status);
	const reducedMotion = useIntroStore((state) => state.reducedMotion);

	if (status === "waiting" || reducedMotion) return null;

	const playing = status === "playing";
	return (
		<button
			type="button"
			data-intro-control
			onClick={() => (playing ? skipIntro() : replayIntro())}
			className="absolute right-4 bottom-3.5 min-h-11 cursor-pointer rounded-full border border-[#2E333C] bg-[rgba(16,19,24,0.72)] px-4 text-[13px] text-[#C9CDD3] backdrop-blur-[6px] transition-colors hover:border-[#B8F25C] hover:text-[#B8F25C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8F25C]">
			{playing ? "Skip intro" : "Replay intro"}
		</button>
	);
}
