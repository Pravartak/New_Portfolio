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
import { BLOCK_EULER_ORDER } from "./blockPose";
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
const restRotation = new Euler(REST_ROTATION_X, REST_ROTATION_Y, 0, BLOCK_EULER_ORDER);
/** Short stem from the dial down toward the block; it stops short of the block's top edge. */
const STEM = { radius: 0.045, clearance: 0.08 };

function setCursor(cursor: string) {
	document.body.style.cursor = cursor;
}

/**
 * One dial centred above the front block, stem pointing down. It belongs to
 * no block, so it stays put while the ring turns beneath it; it turns with
 * the ring (its front edge moves the same way as the blocks) and with raw
 * wheel input. Dragging it left moves forward, right moves back.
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
	// Above the block's top edge, in the block's rest pose.
	const position = useMemo(
		() =>
			new Vector3(0, size.h / 2 + KNOB.gap + KNOB.length / 2, 0)
				.applyEuler(restRotation)
				.toArray(),
		[size.h],
	);
	const stemLength = KNOB.gap - STEM.clearance;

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
			spinner.current.rotation.y =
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
		let lastX = event.nativeEvent.clientX;
		let travel = 0;
		const onMove = (e: PointerEvent) => {
			const dx = e.clientX - lastX;
			lastX = e.clientX;
			// The dial's front edge follows the pointer.
			deck.spin -= dx * KNOB.perDragPx;
			travel += dx;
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
				<mesh>
					<cylinderGeometry args={[radius + 0.006, radius + 0.006, 0.024, 64]} />
					<meshBasicMaterial ref={accent} color={accentColor} transparent opacity={0} />
				</mesh>
			</group>
			<mesh position={[0, -(KNOB.length + stemLength) / 2, 0]}>
				<cylinderGeometry args={[STEM.radius, STEM.radius, stemLength, 24]} />
				<meshStandardMaterial color="#3a3f48" metalness={0.8} roughness={0.35} />
			</mesh>
		</group>
	);
}
