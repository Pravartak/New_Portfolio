"use client";

import { sections } from "@/app/content/site";
import { goTo } from "../scene/deckControl";
import { useDeckStore } from "../scene/deckState";

/**
 * One dot per block: a column on the right, a row above the bottom edge on
 * phones (labels hidden there). Fades in with the intro's UI (--ui).
 */
export default function SideDots() {
	const target = useDeckStore((state) => state.target);

	return (
		<nav
			aria-label="Sections"
			className="pointer-events-auto absolute top-1/2 right-3.5 flex -translate-y-1/2 flex-col opacity-[var(--ui,0)] max-[600px]:top-auto max-[600px]:right-auto max-[600px]:bottom-[58px] max-[600px]:left-1/2 max-[600px]:-translate-x-1/2 max-[600px]:translate-y-0 max-[600px]:flex-row">
			{sections.map((section, index) => {
				const current = index === target;
				return (
					<button
						key={section.id || "hero"}
						type="button"
						aria-label={`Go to ${section.label}`}
						aria-current={current ? "true" : undefined}
						onClick={() => goTo(index)}
						className="group flex min-h-10 cursor-pointer items-center justify-end gap-2.5 px-1.5 text-[13px] text-muted aria-[current=true]:text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
						<span className="opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 group-aria-[current=true]:opacity-100 max-[600px]:hidden">
							{section.label}
						</span>
						<i
							aria-hidden
							className="block size-[9px] rounded-full border border-[#5A606B] transition-[background-color,box-shadow,border-color] duration-300 group-aria-[current=true]:border-accent group-aria-[current=true]:bg-accent group-aria-[current=true]:shadow-[0_0_12px_rgba(184,242,92,0.75)]"
						/>
					</button>
				);
			})}
		</nav>
	);
}
