import { Euler, Vector3 } from "three";
import type { BlockSize } from "./constants";
import { live } from "./introState";

const euler = new Euler();

/**
 * World position of the drop's impact point on the hero's face, from the pose
 * IntroDirector set this frame. Writes into `target` and returns it.
 */
export function impactPoint(size: BlockSize, target: Vector3) {
	euler.set(live.heroRotX, live.heroRotY, 0);
	target.set(size.impact[0], size.impact[1], size.d / 2).applyEuler(euler);
	target.y += live.heroY;
	return target;
}
