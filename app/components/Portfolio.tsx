"use client";

import dynamic from "next/dynamic";
import { useDeckInput } from "./scene/deckInput";
import ScrollHint from "./ui/ScrollHint";
import SideDots from "./ui/SideDots";
import SkipButton from "./ui/SkipButton";

// three.js needs the browser (WebGL, window), so the scene skips prerendering.
const Scene = dynamic(() => import("./scene/Scene"), { ssr: false });

/** Entry point for the 3D portfolio. Later it will pick 3D or the 2D fallback. */
export default function Portfolio() {
	useDeckInput();

	return (
		// touch-none: swipes move the deck instead of scrolling or zooming the page.
		<div className="fixed inset-0 touch-none overflow-hidden bg-[#040506]">
			{/* The engraved name is a texture, so screen readers get it here,
			    readable before the intro ends. */}
			<h1 className="sr-only">Pravartak Ambhore</h1>
			<Scene />
			<p
				aria-hidden
				className="pointer-events-none absolute top-5 left-[22px] font-heading text-[19px] leading-none font-semibold text-heading opacity-[var(--ui,0)]">
				PA<span className="text-accent">.</span>
			</p>
			<SideDots />
			<ScrollHint />
			<SkipButton />
		</div>
	);
}
