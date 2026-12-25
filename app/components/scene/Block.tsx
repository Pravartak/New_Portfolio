"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Color, type BufferGeometry, type Group, type MeshPhysicalMaterial } from "three";
import { blockPose, createPose } from "./blockPose";
import { BLOCK_MATERIAL, ENV_INTENSITY_START } from "./constants";
import Drop from "./Drop";
import { live, useIntroStore } from "./introState";
import NameEngraving from "./NameEngraving";
import Ripples from "./Ripples";
import Splash from "./Splash";

const baseColor = new Color(BLOCK_MATERIAL.color);

interface BlockProps {
	/** Position in the deck; 0 is the hero with the engraved name. */
	index: number;
	/** The slab, shared by every block. */
	geometry: BufferGeometry;
}

/**
 * One block of the deck, posed every frame by blockPose(). Blocks farther
 * back get darker and reflect less. The hero (index 0) also carries the
 * engraved name and, while the intro plays, the drop, splash and ripples.
 */
export default function Block({ index, geometry }: BlockProps) {
	const isHero = index === 0;
	const playing = useIntroStore((state) => isHero && state.status === "playing");
	const group = useRef<Group>(null);
	const material = useRef<MeshPhysicalMaterial>(null);
	const pose = useRef(createPose());

	useFrame(() => {
		const p = blockPose(index, pose.current);
		const g = group.current;
		if (g) {
			g.visible = p.visible;
			g.position.set(0, p.y, p.z);
			g.rotation.set(p.rotX, p.rotY, 0);
			g.scale.setScalar(p.scale);
		}
		const m = material.current;
		if (m) {
			m.color.copy(baseColor).multiplyScalar(0.5 + 0.5 * p.dim);
			m.envMapIntensity = live.env * (0.3 + 0.7 * p.dim);
		}
	});

	return (
		<>
			<group ref={group} visible={false}>
				<mesh geometry={geometry}>
					<meshPhysicalMaterial
						ref={material}
						{...BLOCK_MATERIAL}
						envMapIntensity={ENV_INTENSITY_START}
					/>
				</mesh>
				{isHero && <NameEngraving />}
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
