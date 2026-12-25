"use client";

import { sections } from "@/app/content/site";
import { useDeckStore } from "../scene/deckState";
import { useIntroStore } from "../scene/introState";

/** "Scroll, swipe or turn the knob", after the intro and until the last block. */
export default function ScrollHint() {
	const target = useDeckStore((state) => state.target);
	const done = useIntroStore((state) => state.status === "done");
	const shown = done && target < sections.length - 1;

	return (
		<div
			aria-hidden
			className={`absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2.5 text-[13px] text-subtle transition-opacity duration-400 ${shown ? "opacity-100" : "opacity-0"}`}>
			<div className="relative h-[26px] w-[17px] rounded-[9px] border-[1.5px] border-[#5A606B]">
				<div className="absolute top-[5px] left-1/2 -ml-px h-1.5 w-0.5 rounded-sm bg-accent motion-safe:animate-[hint-roll_1.6s_infinite]" />
			</div>
			<span className="max-[600px]:hidden">Scroll, swipe or turn the knob</span>
		</div>
	);
}
