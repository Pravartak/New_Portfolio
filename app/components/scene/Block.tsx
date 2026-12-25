"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type { Group, MeshPhysicalMaterial } from "three";
import {
	BLOCK_MATERIAL,
	BLOCK_SIZES,
	EDGE_FILLET,
	ENV_INTENSITY_START,
	INTRO_RISE_FROM_Y,
	INTRO_ROTATION_X,
} from "./constants";
import Drop from "./Drop";
import { live, useIntroStore } from "./introState";
import NameEngraving from "./NameEngraving";
import Ripples from "./Ripples";
import { slabGeometry } from "./slabGeometry";
import Splash from "./Splash";
import { useBlockMode } from "./useBlockMode";

/**
 * The hero block with the engraved name. Its pose and reflections come from
 * IntroDirector's `live` values; the drop, splash and ripples are mounted
 * only while the intro plays.
 */
export default function Block() {
	const mode = useBlockMode();
	const playing = useIntroStore((state) => state.status === "playing");
	const group = useRef<Group>(null);
	const material = useRef<MeshPhysicalMaterial>(null);

	const geometry = useMemo(() => {
		const { w, h, d, r } = BLOCK_SIZES[mode];
		return slabGeometry(w, h, d, r, EDGE_FILLET);
	}, [mode]);

	useEffect(() => () => geometry.dispose(), [geometry]);

	useFrame(() => {
		group.current?.position.setY(live.heroY);
		group.current?.rotation.set(live.heroRotX, live.heroRotY, 0);
		if (material.current) material.current.envMapIntensity = live.env;
	});

	return (
		<>
			<group
				ref={group}
				position={[0, INTRO_RISE_FROM_Y, 0]}
				rotation={[INTRO_ROTATION_X, 0, 0]}>
				<mesh geometry={geometry}>
					<meshPhysicalMaterial
						ref={material}
						{...BLOCK_MATERIAL}
						envMapIntensity={ENV_INTENSITY_START}
					/>
				</mesh>
				<NameEngraving />
				{playing && <Ripples />}
			</group>
			{playing && (
				<>
					<Drop />
					<Splash />
				</>
			)}
		</>
	);
}
