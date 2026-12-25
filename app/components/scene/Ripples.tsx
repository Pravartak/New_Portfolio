"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { AdditiveBlending, Color, type Mesh, type MeshBasicMaterial, RingGeometry } from "three";
import { BLOCK_SIZES, LIME, RIPPLE } from "./constants";
import { intro } from "./introState";
import { useBlockMode } from "./useBlockMode";

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Two lime rings spreading across the face from the impact point. A child of
 * the hero group, so they lie flat on the face.
 */
export default function Ripples() {
	const size = BLOCK_SIZES[useBlockMode()];
	const rings = useRef<(Mesh | null)[]>([]);
	const geometry = useMemo(() => new RingGeometry(0.92, 1, 72), []);
	// Above 1, so the rings bloom.
	const color = useMemo(() => new Color(LIME).multiplyScalar(1.5), []);

	useEffect(() => () => geometry.dispose(), [geometry]);

	useFrame(() => {
		rings.current.forEach((ring, j) => {
			if (!ring) return;
			const age = intro.splash - j * RIPPLE.gap;
			ring.visible = age > 0 && age < 1;
			if (!ring.visible) return;
			ring.scale.setScalar(RIPPLE.scaleFrom + easeOutCubic(age) * RIPPLE.scaleBy);
			(ring.material as MeshBasicMaterial).opacity = (1 - age) * RIPPLE.opacity[j];
		});
	});

	return RIPPLE.opacity.map((_, j) => (
		<mesh
			key={j}
			ref={(ring) => {
				rings.current[j] = ring;
			}}
			geometry={geometry}
			position={[size.impact[0], size.impact[1], size.d / 2 + 0.006]}
			visible={false}>
			<meshBasicMaterial
				color={color}
				transparent
				opacity={0}
				blending={AdditiveBlending}
				depthWrite={false}
			/>
		</mesh>
	));
}
