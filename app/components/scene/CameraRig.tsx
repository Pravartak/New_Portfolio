"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo } from "react";
import { MathUtils } from "three";
import {
	BLOCK_SIZES,
	CAMERA_FOV,
	CAMERA_LOOK_Y,
	CAMERA_Y,
} from "./constants";
import { intro } from "./introState";
import { useBlockMode } from "./useBlockMode";

/**
 * Moves the camera back just far enough that the block fits inside its share
 * of the viewport (fitW × fitH), whichever of width or height is tighter.
 * During the intro it starts farther back (intro.camMul) and eases in.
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
		camera.position.set(0, CAMERA_Y, distance * intro.camMul);
		camera.lookAt(0, CAMERA_LOOK_Y, 0);
	});

	return null;
}
