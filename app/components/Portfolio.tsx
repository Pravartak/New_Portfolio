"use client";

import dynamic from "next/dynamic";
import SkipButton from "./ui/SkipButton";

// three.js needs the browser (WebGL, window), so the scene skips prerendering.
const Scene = dynamic(() => import("./scene/Scene"), { ssr: false });

/** Entry point for the 3D portfolio. Later it will pick 3D or the 2D fallback. */
export default function Portfolio() {
	return (
		<div className="fixed inset-0 bg-[#040506]">
			{/* The engraved name is a texture, so screen readers get it here,
			    readable before the intro ends. */}
			<h1 className="sr-only">Pravartak Ambhore</h1>
			<Scene />
			<SkipButton />
		</div>
	);
}
