"use client";

import { useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer, ToneMapping } from "@react-three/postprocessing";
import { type BloomEffect, ToneMappingMode } from "postprocessing";
import { useRef } from "react";
import { BLOOM } from "./constants";
import { live } from "./introState";

/**
 * Bloom, then ACES Filmic tone mapping. Bloom strength rises as the name
 * ignites, from BLOOM.strengthStart to BLOOM.strengthLit (see IntroDirector).
 */
export default function Effects() {
	const bloom = useRef<BloomEffect>(null);

	useFrame(() => {
		if (bloom.current) bloom.current.intensity = live.bloom;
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
