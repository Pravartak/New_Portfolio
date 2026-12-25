"use client";

import { useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer, ToneMapping } from "@react-three/postprocessing";
import { type BloomEffect, ToneMappingMode } from "postprocessing";
import { useRef } from "react";
import { BLOOM, NAME_GLOW_FULL } from "./constants";
import { nameState } from "./nameState";

/**
 * Bloom, then ACES Filmic tone mapping. Bloom strength rises with the name's
 * glow, from BLOOM.strengthStart when dark to BLOOM.strengthLit at full glow.
 */
export default function Effects() {
	const bloom = useRef<BloomEffect>(null);

	useFrame(() => {
		if (!bloom.current) return;
		const ignite = Math.min(1, nameState.glow / NAME_GLOW_FULL);
		bloom.current.intensity =
			BLOOM.strengthStart + (BLOOM.strengthLit - BLOOM.strengthStart) * ignite;
	});

	return (
		<EffectComposer multisampling={4}>
			<Bloom
				ref={bloom}
				mipmapBlur
				luminanceThreshold={BLOOM.threshold}
				radius={BLOOM.radius}
				intensity={BLOOM.strengthStart}
			/>
			<ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
		</EffectComposer>
	);
}
