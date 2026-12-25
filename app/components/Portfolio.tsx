"use client";

import dynamic from "next/dynamic";

// three.js needs the browser (WebGL, window), so the scene skips prerendering.
const Scene = dynamic(() => import("./scene/Scene"), { ssr: false });

/** Entry point for the 3D portfolio. Later it will pick 3D or the 2D fallback. */
export default function Portfolio() {
	return (
		<div className="fixed inset-0 bg-[#040506]">
			<Scene />
		</div>
	);
}
