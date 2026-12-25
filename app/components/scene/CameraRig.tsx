"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo } from "react";
import { MathUtils } from "three";
import {
	BLOCK_SIZES,
	CAMERA_FOV,
	CAMERA_LOOK_Y,
	CAMERA_Y,
	DECK,
} from "./constants";
import { deck } from "./deckState";
import { intro } from "./introState";
import { useBlockMode } from "./useBlockMode";

/**
 * Moves the camera back just far enough that the block fits inside its share
 * of the viewport (fitW × fitH), whichever of width or height is tighter.
 * During the intro it starts farther back (intro.camMul) and eases in.
 * While the ring turns it eases back and leans toward where the deck is
 * heading, still looking at the front block, so the turn feels like an orbit.
 */
export default function CameraRig() {
	const mode = useBlockMode();
	const width = useThree((state) => state.size.width);
	const height = useThree((state) => state.size.height);

	const distance = useMemo(() => {
		const block = BLOCK_SIZES[mode];
		const aspect = width / height;
		const halfFovTan = Math.tan(MathUtils.degToRad(CAMERA_FOV / 2));
		const fitHeight = block.h / block.fitH / (2 * halfFovTan);
		const fitWidth = block.w / block.fitW / (2 * halfFovTan * aspect);
		return Math.max(fitHeight, fitWidth) + block.d / 2;
	}, [mode, width, height]);

	useFrame(({ camera }) => {
		const pull = 1 + deck.travel * DECK.cameraPull;
		const sway = deck.direction * deck.travel * DECK.cameraSway;
		camera.position.set(sway, CAMERA_Y, distance * intro.camMul * pull);
		camera.lookAt(0, CAMERA_LOOK_Y, 0);
	});

	return null;
}
