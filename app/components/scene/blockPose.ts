import { MathUtils } from "three";
import {
	DECK,
	INTRO_RISE_FROM_Y,
	INTRO_ROTATION_X,
	PARALLAX,
	REST_ROTATION_X,
	REST_ROTATION_Y,
} from "./constants";
import { deck } from "./deckState";
import { intro, live } from "./introState";

export interface BlockPose {
	y: number;
	z: number;
	rotX: number;
	rotY: number;
	scale: number;
	/** Brightness 0..1: blocks farther back are darker. */
	dim: number;
	visible: boolean;
}

export function createPose(): BlockPose {
	return { y: 0, z: 0, rotX: 0, rotY: 0, scale: 1, dim: 1, visible: false };
}

const clamp01 = (x: number) => MathUtils.clamp(x, 0, 1);

/**
 * Where block k is this frame, from the deck position, the intro and the
 * pointer (plan "Block positions"). A pure function of shared state, so a
 * block and the drop aiming at it always agree, whatever order they update in.
 */
export function blockPose(k: number, pose: BlockPose) {
	const r = k - deck.current;
	let y = 0;
	let z = 0;
	let rotX = REST_ROTATION_X;
	let rotY = REST_ROTATION_Y;
	let scale = 1;
	let dim = 1;
	let visible = true;

	if (r >= 0) {
		// Waiting behind the front block. Before the deck slides in (intro),
		// the blocks behind the hero sit farther back and dark.
		const behind = DECK.behind;
		const rr = r + (k > 0 ? (1 - intro.deckIn) * DECK.slideInSteps : 0);
		y = -rr * behind.y;
		z = -rr * behind.z;
		scale = 1 - rr * behind.scale;
		rotX = REST_ROTATION_X + rr * behind.tilt;
		dim = clamp01(1 - rr * behind.dim) * (k > 0 ? intro.deckIn : 1);
		visible = rr < behind.hideAfter && dim > 0.01;
	} else {
		// Flipping away: up, toward the camera and tilting back.
		const t = -r;
		y = t * DECK.out.rise;
		z = t * DECK.out.toward;
		rotX = REST_ROTATION_X - t * DECK.out.tilt;
		rotY = REST_ROTATION_Y * (1 - t);
		visible = t < DECK.out.hideAfter;
	}

	if (k === 0) {
		// The hero's intro: rises from below face-up, then stands. Once the
		// intro is over these are all no-ops.
		y += (1 - intro.rise) * INTRO_RISE_FROM_Y;
		rotX = MathUtils.lerp(INTRO_ROTATION_X, rotX, intro.stand);
		rotY *= intro.flood;
	}

	// Only the block at the front follows the mouse.
	const near = clamp01(1 - Math.abs(r));
	rotX += live.pointerY * PARALLAX.x * near;
	rotY += live.pointerX * PARALLAX.y * near;

	pose.y = y;
	pose.z = z;
	pose.rotX = rotX;
	pose.rotY = rotY;
	pose.scale = scale;
	pose.dim = dim;
	pose.visible = visible;
	return pose;
}
