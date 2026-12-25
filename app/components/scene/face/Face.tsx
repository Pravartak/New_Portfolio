"use client";

import { useFrame } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useState } from "react";
import { Color, MeshBasicMaterial } from "three";
import { sections } from "@/app/content/site";
import type { BlockPose } from "../blockPose";
import { BLOCK_SIZES } from "../constants";
import { deck, useDeckStore } from "../deckState";
import { intro, useIntroStore } from "../introState";
import { useBlockMode } from "../useBlockMode";
import { FaceContext, type FaceContextValue, type Tone, TONES } from "./faceKit";
import { AboutFace, ContactFace, ExperienceFace, HeroFace, ProjectFace } from "./faces";

/** Face width in face units: the mockup's canvas layout widths. */
const FACE_WIDTH = { landscape: 1000, portrait: 330 } as const;

/** Lift off the block's front face, so the content never z-fights it. */
const FACE_LIFT = 0.002;

function createMaterials() {
	const entries = Object.entries(TONES).map(([tone, [color, opacity]]) => [
		tone,
		new MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false }),
	]);
	return Object.fromEntries(entries) as Record<Tone, MeshBasicMaterial>;
}

const baseColors = Object.fromEntries(
	Object.entries(TONES).map(([tone, [color]]) => [tone, new Color(color)]),
) as Record<Tone, Color>;

/** Dims every face material to `brightness` and fades it to `fade`. */
function shadeMaterials(
	mats: Record<Tone, MeshBasicMaterial>,
	images: Set<MeshBasicMaterial>,
	brightness: number,
	fade: number,
) {
	for (const tone of Object.keys(mats) as Tone[]) {
		const material = mats[tone];
		material.color.copy(baseColors[tone]).multiplyScalar(brightness);
		material.opacity = TONES[tone][1] * fade;
	}
	for (const material of images) {
		material.color.setScalar(brightness);
		material.opacity = fade;
	}
}

/** True when block `index` is at the front, not moving, and the intro is over. */
function isFrontAndSettled(index: number) {
	return (
		useIntroStore.getState().status === "done" &&
		useDeckStore.getState().target === index &&
		Math.abs(deck.current - index) < 0.001
	);
}

interface FaceProps {
	index: number;
	/** The block's pose this frame; the face dims with it. */
	pose: RefObject<BlockPose>;
}

/**
 * The printed content on a block's front face, as real text meshes (troika
 * SDF text), so it stays sharp at any angle and links can be clicked. Like
 * the mockup, the content dims with the block (0.3 + 0.7 × dim), and the
 * hero's fades in with the intro's UI.
 */
export default function Face({ index, pose }: FaceProps) {
	const mode = useBlockMode();
	const size = BLOCK_SIZES[mode];
	const width = FACE_WIDTH[mode];
	const height = (width * size.h) / size.w;
	const [mats] = useState(createMaterials);
	const [images] = useState(() => new Set<MeshBasicMaterial>());

	useEffect(
		() => () => {
			for (const material of Object.values(mats)) material.dispose();
		},
		[mats],
	);

	useFrame(() => {
		const brightness = 0.3 + 0.7 * pose.current.dim;
		const fade = index === 0 && useIntroStore.getState().status !== "done" ? intro.ui : 1;
		shadeMaterials(mats, images, brightness, fade);
	});

	const context = useMemo<FaceContextValue>(
		() => ({
			mats,
			images,
			index,
			portrait: mode === "portrait",
			width,
			height,
			isActive: () => isFrontAndSettled(index),
		}),
		[mats, images, index, mode, width, height],
	);

	const face = sections[index].face;
	const scale = size.w / width;

	return (
		<FaceContext.Provider value={context}>
			<group position={[-size.w / 2, size.h / 2, size.d / 2 + FACE_LIFT]} scale={[scale, scale, 1]}>
				{face.kind === "hero" && <HeroFace face={face} />}
				{face.kind === "about" && <AboutFace face={face} />}
				{face.kind === "experience" && <ExperienceFace face={face} />}
				{face.kind === "project" && <ProjectFace face={face} />}
				{face.kind === "contact" && <ContactFace face={face} />}
			</group>
		</FaceContext.Provider>
	);
}
