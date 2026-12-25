"use client";

import { sections } from "@/app/content/site";
import { goTo } from "../scene/deckControl";
import { useDeckStore } from "../scene/deckState";

/**
 * One dot per block, in a row centred near the bottom edge, running the same
 * way the ring turns. The current section's name sits above the row. Fades
 * in with the intro's UI (--ui).
 */
export default function SideDots() {
	const target = useDeckStore((state) => state.target);

	return (
		<nav
			aria-label="Sections"
			className="pointer-events-auto absolute bottom-[52px] left-1/2 flex -translate-x-1/2 flex-col items-center opacity-[var(--ui,0)]">
			<p aria-hidden className="mb-0.5 text-[13px] leading-none whitespace-nowrap text-heading">
				{sections[target].label}
			</p>
			<div className="flex">
				{sections.map((section, index) => {
					const current = index === target;
					return (
						<button
							key={section.id || "hero"}
							type="button"
							aria-label={`Go to ${section.label}`}
							aria-current={current ? "true" : undefined}
							title={section.label}
							onClick={() => goTo(index)}
							className="group flex size-10 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent max-[600px]:w-9">
							<i
								aria-hidden
								className="block size-[9px] rounded-full border border-[#5A606B] transition-[background-color,box-shadow,border-color] duration-300 group-hover:border-muted group-aria-[current=true]:border-accent group-aria-[current=true]:bg-accent group-aria-[current=true]:shadow-[0_0_12px_rgba(184,242,92,0.75)]"
							/>
						</button>
					);
				})}
			</div>
		</nav>
	);
}
