"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { type Mesh, SphereGeometry, Vector3 } from "three";
import { BLOCK_SIZES, DROP, DROP_MATERIAL } from "./constants";
import { impactPoint } from "./impactPoint";
import { intro } from "./introState";
import { useBlockMode } from "./useBlockMode";

/** A sphere with its top half pinched and pulled up into a teardrop. */
function teardropGeometry() {
	const radius = DROP.radius;
	const geometry = new SphereGeometry(radius, 48, 32);
	const position = geometry.attributes.position;
	for (let i = 0; i < position.count; i++) {
		const y = position.getY(i);
		if (y <= 0) continue;
		const pinch = 1 - Math.pow(y / radius, 1.4) * 0.62;
		position.setX(i, position.getX(i) * pinch);
		position.setZ(i, position.getZ(i) * pinch);
		position.setY(i, y * 1.55);
	}
	geometry.computeVertexNormals();
	return geometry;
}

const impact = new Vector3();

/**
 * The glassy lime drop that falls onto the face. Mounted only during the
 * intro, and drawn only while it's in the air, so the transmission pass
 * costs nothing the rest of the time.
 */
export default function Drop() {
	const mode = useBlockMode();
	const get = useThree((state) => state.get);
	const mesh = useRef<Mesh>(null);
	const geometry = useMemo(() => teardropGeometry(), []);

	useEffect(() => () => geometry.dispose(), [geometry]);

	// Compile the transmission shader now, not on the first falling frame,
	// so the drop doesn't stutter as it appears.
	useEffect(() => {
		const drop = mesh.current;
		if (!drop) return;
		const { gl, scene, camera } = get();
		drop.visible = true;
		gl.compile(scene, camera);
		drop.visible = false;
	}, [get]);

	useFrame(() => {
		const drop = mesh.current;
		if (!drop) return;
		const t = intro.drop;
		drop.visible = t > 0 && t < 1;
		if (!drop.visible) return;

		// Starts slow and speeds up like gravity, stretching as it goes.
		impactPoint(BLOCK_SIZES[mode], impact);
		drop.position.set(impact.x, impact.y + (1 - t * t) * DROP.height + DROP.lift, impact.z);
		drop.scale.set(1 - t * DROP.squeeze, 1 + t * DROP.stretch, 1 - t * DROP.squeeze);
	});

	return (
		<mesh ref={mesh} geometry={geometry} visible={false}>
			<meshPhysicalMaterial {...DROP_MATERIAL} />
		</mesh>
	);
}
