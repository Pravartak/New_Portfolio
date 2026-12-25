import { Euler, Vector3 } from "three";
import { BLOCK_EULER_ORDER, blockPose, createPose } from "./blockPose";
import type { BlockSize } from "./constants";

const euler = new Euler();
const pose = createPose();

/**
 * World position of the drop's impact point on the hero's face this frame.
 * Writes into `target` and returns it.
 */
export function impactPoint(size: BlockSize, target: Vector3) {
	blockPose(0, size, pose);
	euler.set(pose.rotX, pose.rotY, 0, BLOCK_EULER_ORDER);
	target.set(size.impact[0], size.impact[1], size.d / 2).applyEuler(euler);
	target.x += pose.x;
	target.y += pose.y;
	target.z += pose.z;
	return target;
}
