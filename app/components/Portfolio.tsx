"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode, useEffect, useState } from "react";
import { type RenderMode, pickRenderMode } from "./renderMode";
import { useDeckInput } from "./scene/deckInput";
import { useIntroStore } from "./scene/introState";
import HeroPlaceholder from "./ui/HeroPlaceholder";
import HiddenSections from "./ui/HiddenSections";
import ScrollHint from "./ui/ScrollHint";
import SideDots from "./ui/SideDots";
import SkipButton from "./ui/SkipButton";

// three.js needs the browser (WebGL, window), so the scene skips prerendering.
// Both versions load on demand: 3D visitors never download FlatSite, and
// fallback visitors never download three.js.
const Scene = dynamic(() => import("./scene/Scene"), { ssr: false });
const FlatSite = dynamic(() => import("./fallback/FlatSite"), {
	ssr: false,
	loading: () => <HeroPlaceholder />,
});

/**
 * Entry point. Shows the HTML hero at once, then picks the 3D site or the 2D
 * fallback (see renderMode.ts). The hidden sections are server-rendered, so
 * search engines get every block's text either way.
 */
export default function Portfolio() {
	const [mode, setMode] = useState<RenderMode | null>(null);
	const introStarted = useIntroStore((state) => state.status !== "waiting");

	useEffect(() => {
		let active = true;
		pickRenderMode().then((picked) => {
			if (active) setMode(picked);
		});
		return () => {
			active = false;
		};
	}, []);

	if (mode === "flat") return <FlatSite />;

	return (
		// touch-none: swipes move the deck instead of scrolling or zooming the page.
		<div className="fixed inset-0 touch-none overflow-hidden bg-[#040506]">
			{/* The engraved name and the faces are 3D, so screen readers,
			    search engines and the keyboard get them here as HTML. */}
			<HiddenSections />
			{mode === "3d" && (
				<SceneBoundary onError={() => setMode("flat")}>
					<Site3D />
				</SceneBoundary>
			)}
			<HeroPlaceholder hidden={introStarted} />
		</div>
	);
}

/** The canvas and its HTML overlays. Deck input only listens while it's mounted. */
function Site3D() {
	useDeckInput();

	return (
		<>
			<Scene />
			<p
				aria-hidden
				className="pointer-events-none absolute top-5 left-[22px] font-heading text-[19px] leading-none font-semibold text-heading opacity-[var(--ui,0)]">
				PA<span className="text-accent">.</span>
			</p>
			<SideDots />
			<ScrollHint />
			<SkipButton />
		</>
	);
}

/** If the canvas can't start (say, WebGL fails after all), show the fallback. */
class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
	state = { failed: false };

	static getDerivedStateFromError() {
		return { failed: true };
	}

	componentDidCatch(error: unknown) {
		console.error("[3d] falling back to the 2D site:", error);
		this.props.onError();
	}

	render() {
		return this.state.failed ? null : this.props.children;
	}
}
