"use client";

import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
	CanvasTexture,
	Color,
	Euler,
	type Group,
	type MeshBasicMaterial,
	RepeatWrapping,
	Vector3,
} from "three";
import {
	BLOCK_SIZES,
	DECK_INPUT,
	KNOB,
	LIME,
	REST_ROTATION_X,
	REST_ROTATION_Y,
} from "./constants";
import { isDeckBusy, step } from "./deckControl";
import { markKnobGesture } from "./deckInput";
import { deck } from "./deckState";
import { intro, useIntroStore } from "./introState";
import { useBlockMode } from "./useBlockMode";

/** Dark and light stripes around the knob, used as both colour and bump. */
function knurlTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 256;
	canvas.height = 8;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		for (let i = 0; i < 32; i++) {
			ctx.fillStyle = i % 2 ? "#2a2f38" : "#0c0e12";
			ctx.fillRect(i * 8, 0, 8, 8);
		}
	}
	const texture = new CanvasTexture(canvas);
	texture.wrapS = texture.wrapT = RepeatWrapping;
	texture.repeat.set(2, 1);
	return texture;
}

const accentColor = new Color(LIME).multiplyScalar(1.8);
const restRotation = new Euler(REST_ROTATION_X, REST_ROTATION_Y, 0);

function setCursor(cursor: string) {
	document.body.style.cursor = cursor;
}

/**
 * One knob beside the deck, like a watch crown. It belongs to no block, so it
 * stays still while blocks flip; it turns with deck progress and with raw
 * wheel input. Dragging it up moves forward, down moves back.
 */
export default function Knob() {
	const mode = useBlockMode();
	const getThree = useThree((state) => state.get);
	const knob = useRef<Group>(null);
	const spinner = useRef<Group>(null);
	const accent = useRef<MeshBasicMaterial>(null);
	const texture = useMemo(() => knurlTexture(), []);

	useEffect(() => () => texture.dispose(), [texture]);

	const radius = KNOB.radius[mode];
	const size = BLOCK_SIZES[mode];
	// Beside the block's right edge, in the block's rest pose.
	const position = useMemo(
		() =>
			new Vector3(size.w / 2 + KNOB.gap + KNOB.length / 2, 0, 0)
				.applyEuler(restRotation)
				.toArray(),
		[size.w],
	);

	// It first shows mid-intro; compile its shaders now so that moment doesn't stutter.
	useEffect(() => {
		const group = knob.current;
		if (!group) return;
		const { gl, scene, camera } = getThree();
		group.visible = true;
		gl.compile(scene, camera);
		group.visible = false;
	}, [getThree]);

	useFrame(() => {
		const k = knob.current;
		if (k) {
			k.visible = intro.deckIn > 0.01;
			k.scale.setScalar(Math.max(0.001, intro.deckIn));
		}
		if (spinner.current) {
			spinner.current.rotation.x =
				-deck.current * KNOB.perBlock - deck.spin - (1 - intro.deckIn) * KNOB.introSpin;
		}
		if (accent.current) accent.current.opacity = intro.ui;
	});

	const ready = () => useIntroStore.getState().status === "done";

	function onPointerDown(event: ThreeEvent<PointerEvent>) {
		if (!ready()) return;
		event.stopPropagation();
		markKnobGesture();
		setCursor("grabbing");
		let lastY = event.nativeEvent.clientY;
		let travel = 0;
		const onMove = (e: PointerEvent) => {
			const dy = e.clientY - lastY;
			lastY = e.clientY;
			deck.spin += dy * KNOB.perDragPx;
			travel += dy;
			if (Math.abs(travel) > DECK_INPUT.knobDragPx && !isDeckBusy()) {
				step(travel < 0 ? 1 : -1);
				travel = 0;
			}
		};
		const onUp = () => {
			setCursor("");
			window.removeEventListener("pointermove", onMove);
			window.removeEventListener("pointerup", onUp);
			window.removeEventListener("pointercancel", onUp);
		};
		window.addEventListener("pointermove", onMove);
		window.addEventListener("pointerup", onUp);
		window.addEventListener("pointercancel", onUp);
	}

	return (
		<group ref={knob} position={position} rotation={restRotation} visible={false}>
			<group ref={spinner}>
				<mesh
					rotation={[0, 0, Math.PI / 2]}
					onPointerDown={onPointerDown}
					onPointerOver={() => ready() && document.body.style.cursor !== "grabbing" && setCursor("grab")}
					onPointerOut={() => document.body.style.cursor === "grab" && setCursor("")}>
					<cylinderGeometry args={[radius, radius, KNOB.length, 64]} />
					<meshStandardMaterial
						color="#9aa0ab"
						metalness={0.75}
						roughness={0.3}
						map={texture}
						bumpMap={texture}
						bumpScale={2}
					/>
				</mesh>
				<mesh rotation={[0, 0, Math.PI / 2]}>
					<cylinderGeometry args={[radius + 0.006, radius + 0.006, 0.024, 64]} />
					<meshBasicMaterial ref={accent} color={accentColor} transparent opacity={0} />
				</mesh>
			</group>
			<mesh rotation={[0, 0, Math.PI / 2]} position={[-(KNOB.length / 2 + 0.08), 0, 0]}>
				<cylinderGeometry args={[0.045, 0.045, 0.16, 24]} />
				<meshStandardMaterial color="#3a3f48" metalness={0.8} roughness={0.35} />
			</mesh>
		</group>
	);
}
