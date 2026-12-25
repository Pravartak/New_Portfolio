"use client";

import { useEffect, useMemo } from "react";
import {
	BLOCK_MATERIAL,
	BLOCK_SIZES,
	EDGE_FILLET,
	ENV_INTENSITY_LIT,
	REST_ROTATION_X,
	REST_ROTATION_Y,
} from "./constants";
import NameEngraving from "./NameEngraving";
import { slabGeometry } from "./slabGeometry";
import { useBlockMode } from "./useBlockMode";

/** The hero block in its rest pose, with the engraved name on its face. */
export default function Block() {
	const mode = useBlockMode();

	const geometry = useMemo(() => {
		const { w, h, d, r } = BLOCK_SIZES[mode];
		return slabGeometry(w, h, d, r, EDGE_FILLET);
	}, [mode]);

	useEffect(() => () => geometry.dispose(), [geometry]);

	return (
		<group rotation={[REST_ROTATION_X, REST_ROTATION_Y, 0]}>
			<mesh geometry={geometry}>
				<meshPhysicalMaterial
					{...BLOCK_MATERIAL}
					envMapIntensity={ENV_INTENSITY_LIT}
				/>
			</mesh>
			<NameEngraving />
		</group>
	);
}
