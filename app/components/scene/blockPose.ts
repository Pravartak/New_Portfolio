import { MathUtils } from "three";
import {
	type BlockSize,
	INTRO_RISE_FROM_Y,
	INTRO_ROTATION_X,
	PARALLAX,
	REST_ROTATION_X,
	REST_ROTATION_Y,
	RING,
} from "./constants";
import { deck } from "./deckState";
import { intro, live } from "./introState";

export interface BlockPose {
	x: number;
	y: number;
	z: number;
	rotX: number;
	rotY: number;
	/** Brightness 0..1: blocks farther around the ring are darker. */
	dim: number;
	visible: boolean;
}

/**
 * Block rotations are applied yaw first (the ring), then the tilt, so a block
 * standing at the side of the ring tilts back around its own axis.
 */
export const BLOCK_EULER_ORDER = "YXZ";

export function createPose(): BlockPose {
	return { x: 0, y: 0, z: 0, rotX: 0, rotY: 0, dim: 1, visible: false };
}

/** Radius of the ring and the angle between neighbouring blocks. */
export function ringFor(size: BlockSize) {
	const radius = size.w * RING.radiusPerWidth;
	return { radius, step: (size.w * RING.spacingPerWidth) / radius };
}

/** How far the ring has turned, in radians (negative as the deck goes forward). */
export function ringAngle(size: BlockSize) {
	return -deck.current * ringFor(size).step;
}

const clamp01 = (x: number) => MathUtils.clamp(x, 0, 1);

/**
 * Where block k is this frame. The blocks stand on a ring whose front point
 * is the origin and whose centre is `radius` behind it; block k sits at angle
 * (k − current) × step, facing outward. Going forward turns the ring so the
 * next block comes in from the right.
 *
 * A pure function of shared state, so a block and the drop aiming at it
 * always agree, whatever order they update in.
 */
export function blockPose(k: number, size: BlockSize, pose: BlockPose) {
	const { radius, step } = ringFor(size);
	// Before the intro's slide-in the other blocks wait farther around the ring.
	const r = k - deck.current + (k > 0 ? (1 - intro.deckIn) * RING.slideInSteps : 0);
	const angle = r * step;

	let y = 0;
	let rotX = REST_ROTATION_X;
	let restY = REST_ROTATION_Y;
	const dim = clamp01(1 - Math.abs(r) * RING.dimPerStep) * (k > 0 ? intro.deckIn : 1);

	if (k === 0) {
		// The hero's intro: rises from below face-up, then stands. Once the
		// intro is over these are all no-ops.
		y += (1 - intro.rise) * INTRO_RISE_FROM_Y;
		rotX = MathUtils.lerp(INTRO_ROTATION_X, rotX, intro.stand);
		restY *= intro.flood;
	}

	// Only the block at the front follows the mouse.
	const near = clamp01(1 - Math.abs(r));
	rotX += live.pointerY * PARALLAX.x * near;

	pose.x = radius * Math.sin(angle);
	pose.y = y;
	pose.z = -radius * (1 - Math.cos(angle));
	pose.rotX = rotX;
	pose.rotY = angle + restY + live.pointerX * PARALLAX.y * near;
	pose.dim = dim;
	pose.visible = Math.abs(r) < RING.hideAfter && dim > 0.01;
	return pose;
}
