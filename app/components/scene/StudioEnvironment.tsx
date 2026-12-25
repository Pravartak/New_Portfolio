"use client";

import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { PMREMGenerator, PointLight } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ENV_BLUR, ROOM_MAIN_LIGHT } from "./constants";

/**
 * Gives the glossy blocks something to reflect: three's built-in room scene,
 * blurred so the shine is broad and soft. Built in code, so nothing downloads.
 */
export default function StudioEnvironment() {
	// Read the renderer and scene inside the effect through get(), so the
	// effect owns the change to scene.environment and undoes it on cleanup.
	const get = useThree((state) => state.get);

	useEffect(() => {
		const { gl, scene } = get();
		const pmrem = new PMREMGenerator(gl);
		const room = new RoomEnvironment();
		// The approved mockup used three 0.160's room. Newer versions changed it
		// in two ways that wash the dark block out to pale grey, so undo both:
		// they shifted the room 3.5 units down (putting the viewpoint up by the
		// ceiling softboxes), and they always build the ceiling light at 900
		// where 0.160 used 5 when built without a renderer.
		room.position.y = 0;
		room.traverse((child) => {
			if (child instanceof PointLight) child.intensity = ROOM_MAIN_LIGHT;
		});

		const target = pmrem.fromScene(room, ENV_BLUR);
		scene.environment = target.texture;

		return () => {
			scene.environment = null;
			target.dispose();
			room.dispose();
			pmrem.dispose();
		};
	}, [get]);

	return null;
}
