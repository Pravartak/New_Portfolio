"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { sections } from "@/app/content/site";
import Block from "./Block";
import { BLOCK_SIZES, EDGE_FILLET } from "./constants";
import { deck } from "./deckState";
import Knob from "./Knob";
import { slabGeometry } from "./slabGeometry";
import { useBlockMode } from "./useBlockMode";

/**
 * Every section as a block in one deck, plus the shared knob. Each block
 * poses itself from the deck position (see blockPose.ts).
 */
export default function Deck() {
	const mode = useBlockMode();

	const geometry = useMemo(() => {
		const { w, h, d, r } = BLOCK_SIZES[mode];
		return slabGeometry(w, h, d, r, EDGE_FILLET);
	}, [mode]);

	useEffect(() => () => geometry.dispose(), [geometry]);

	// Reduced-motion moves fade the canvas out and back in.
	useFrame(({ gl }) => {
		const opacity = String(deck.fade);
		if (gl.domElement.style.opacity !== opacity) gl.domElement.style.opacity = opacity;
	});

	return (
		<>
			{sections.map((section, index) => (
				<Block key={section.id || "hero"} index={index} geometry={geometry} />
			))}
			<Knob />
		</>
	);
}
