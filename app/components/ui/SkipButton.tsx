"use client";

import { useEffect } from "react";
import { replayIntro, skipIntro } from "../scene/intro";
import { useIntroStore } from "../scene/introState";

/**
 * "Skip intro" while it plays, "Replay intro" after. Any click, tap, scroll
 * or key (except Tab) anywhere also skips. Hidden under reduced motion, where
 * there is no intro.
 */
export default function SkipButton() {
	const status = useIntroStore((state) => state.status);
	const reducedMotion = useIntroStore((state) => state.reducedMotion);

	useEffect(() => {
		// The button handles its own presses: skipping on its pointerdown or
		// Enter would make the click that follows replay straight away.
		const skip = (event: Event) => {
			if (event.target instanceof Element && event.target.closest("[data-intro-control]")) return;
			skipIntro();
		};
		const onKey = (event: KeyboardEvent) => {
			if (event.key !== "Tab") skip(event);
		};
		window.addEventListener("pointerdown", skip);
		window.addEventListener("wheel", skip, { passive: true });
		window.addEventListener("touchstart", skip, { passive: true });
		window.addEventListener("keydown", onKey);
		return () => {
			window.removeEventListener("pointerdown", skip);
			window.removeEventListener("wheel", skip);
			window.removeEventListener("touchstart", skip);
			window.removeEventListener("keydown", onKey);
		};
	}, []);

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
