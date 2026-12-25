"use client";

import { Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { MeshBasicMaterial } from "three";
import { roundedRectGeometry, strokeGeometry } from "./faceGeometry";
import { linkId, useFaceStore } from "./faceStore";

/**
 * Building blocks for the block faces. Everything is laid out in face units
 * like the mockup's canvas: x runs right from the face's left edge, y runs
 * down from its top edge, and text is placed by its first baseline. Face.tsx
 * scales the units to the block.
 */

/** Static .woff files: troika can't read .woff2 or variable weights. */
export const FONTS = {
	sg500: "/fonts/space-grotesk-latin-500-normal.woff",
	sg600: "/fonts/space-grotesk-latin-600-normal.woff",
	in400: "/fonts/inter-latin-400-normal.woff",
	in500: "/fonts/inter-latin-500-normal.woff",
	in600: "/fonts/inter-latin-600-normal.woff",
} as const;
export type FontKey = keyof typeof FONTS;

/** Colour and opacity of each tone, from the mockup. */
export const TONES = {
	text: ["#F2F3F5", 1],
	body: ["#C9CDD3", 1],
	muted: ["#9AA0AB", 1],
	subtle: ["#8C929D", 1],
	lime: ["#B8F25C", 1],
	limeBright: ["#D6FA9C", 1],
	ink: ["#0E1013", 1],
	pillFill: ["#B8F25C", 0.1],
	pillStroke: ["#B8F25C", 0.3],
	badgeFill: ["#B8F25C", 0.08],
	badgeStroke: ["#B8F25C", 0.32],
	rule: ["#FFFFFF", 0.08],
	frame: ["#12161C", 1],
	frameBorder: ["#FFFFFF", 0.09],
} as const satisfies Record<string, readonly [string, number]>;
export type Tone = keyof typeof TONES;

/**
 * Draw order, since the face materials don't write depth: fills first, then
 * outlines and pictures, then text, then the focus ring.
 */
export const LAYER = { fill: 1, stroke: 2, text: 3, focus: 4 } as const;

export interface FaceContextValue {
	/** One shared material per tone; Face dims and fades them every frame. */
	mats: Record<Tone, MeshBasicMaterial>;
	/** Picture materials, dimmed and faded the same way. */
	images: Set<MeshBasicMaterial>;
	index: number;
	portrait: boolean;
	/** Face size in face units. */
	width: number;
	height: number;
	/** True when this face's links may be used: the front block, settled, after the intro. */
	isActive: () => boolean;
}

export const FaceContext = createContext<FaceContextValue | null>(null);

export function useFace() {
	const face = useContext(FaceContext);
	if (!face) throw new Error("Face parts must be inside <Face>");
	return face;
}

export interface Size {
	w: number;
	h: number;
}

const ZERO: Size = { w: 0, h: 0 };

/**
 * Measured sizes for a layout whose positions depend on how text wraps.
 * `on(key)` is an onSize callback; `get(key)` is the size, 0×0 until known;
 * `has(...keys)` says whether all of them are measured yet.
 */
export function useMeasures() {
	const [sizes, setSizes] = useState<Record<string, Size>>({});
	return {
		on: (key: string) => (size: Size) =>
			setSizes((previous) => {
				const old = previous[key];
				if (old && Math.abs(old.w - size.w) < 0.01 && Math.abs(old.h - size.h) < 0.01) {
					return previous;
				}
				return { ...previous, [key]: size };
			}),
		get: (key: string) => sizes[key] ?? ZERO,
		has: (...keys: string[]) => keys.every((key) => key in sizes),
	};
}

type Align = "left" | "center" | "right";

interface FaceTextProps {
	text: string;
	/** Anchor point: the first baseline, at the left, centre or right edge. */
	x: number;
	y: number;
	size: number;
	font: FontKey;
	tone: Tone;
	align?: Align;
	/** Wraps to this width when set. */
	maxWidth?: number;
	lineHeight?: number;
	/** "middle" centres the line box on y instead, for text inside pills and buttons. */
	anchor?: "baseline" | "middle";
	/** Called with the text block's width and height (lines × line height) once laid out. */
	onSize?: (size: Size) => void;
}

interface TroikaInfo {
	textRenderInfo?: { blockBounds: [number, number, number, number] };
}

export function FaceText({
	text,
	x,
	y,
	size,
	font,
	tone,
	align = "left",
	maxWidth,
	lineHeight = 1.2,
	anchor = "baseline",
	onSize,
}: FaceTextProps) {
	const { mats } = useFace();
	return (
		<Text
			font={FONTS[font]}
			fontSize={size}
			maxWidth={maxWidth}
			lineHeight={lineHeight}
			anchorX={align}
			anchorY={anchor === "middle" ? "middle" : "top-baseline"}
			textAlign={align}
			position={[x, -y, 0]}
			material={mats[tone]}
			renderOrder={LAYER.text}
			sdfGlyphSize={64}
			onSync={(mesh: TroikaInfo) => {
				const bounds = mesh.textRenderInfo?.blockBounds;
				if (bounds) onSize?.({ w: bounds[2] - bounds[0], h: bounds[3] - bounds[1] });
			}}>
			{text}
		</Text>
	);
}

interface RoundRectProps {
	/** Top-left corner. */
	x: number;
	y: number;
	w: number;
	h: number;
	r: number;
	tone: Tone;
	/** Outline width; leave out for a filled shape. */
	stroke?: number;
	layer?: number;
}

export function RoundRect({ x, y, w, h, r, tone, stroke, layer }: RoundRectProps) {
	const { mats } = useFace();
	const geometry = useMemo(
		() => roundedRectGeometry(Math.max(w, 0.01), Math.max(h, 0.01), r, stroke),
		[w, h, r, stroke],
	);
	useEffect(() => () => geometry.dispose(), [geometry]);
	return (
		<mesh
			geometry={geometry}
			material={mats[tone]}
			position={[x, -y, 0]}
			renderOrder={layer ?? (stroke ? LAYER.stroke : LAYER.fill)}
		/>
	);
}

/** A 1-unit hairline across the face, like the mockup's row dividers. */
export function Rule({ x, y, w }: { x: number; y: number; w: number }) {
	return <RoundRect x={x} y={y} w={w} h={1} r={0} tone="rule" />;
}

type ArrowKind = "right" | "up-right";

/** Arrow glyph width for a font size; the fonts' latin subset has no arrows. */
const arrowWidth = (size: number) => size * 0.62;
const arrowGap = (size: number) => size * 0.42;

/** → or ↗, drawn as strokes, sitting on the baseline `y` and starting at `x`. */
function Arrow({ kind, x, y, size, tone }: { kind: ArrowKind; x: number; y: number; size: number; tone: Tone }) {
	const { mats } = useFace();
	const geometry = useMemo(() => {
		const a = arrowWidth(size);
		const head = a * 0.42;
		if (kind === "right") {
			const mid = y - size * 0.34;
			return strokeGeometry(
				[
					[[x, mid], [x + a, mid]],
					[[x + a - head, mid - head], [x + a, mid]],
					[[x + a - head, mid + head], [x + a, mid]],
				],
				size * 0.085,
			);
		}
		const s = a * 0.82;
		const bottom = y - size * 0.06;
		const left = x + (a - s) / 2;
		return strokeGeometry(
			[
				[[left, bottom], [left + s, bottom - s]],
				[[left + s - head * 1.15, bottom - s], [left + s, bottom - s]],
				[[left + s, bottom - s + head * 1.15], [left + s, bottom - s]],
			],
			size * 0.085,
		);
	}, [kind, x, y, size]);
	useEffect(() => () => geometry.dispose(), [geometry]);
	return <mesh geometry={geometry} material={mats[tone]} renderOrder={LAYER.text} />;
}

interface PillsProps {
	items: readonly string[];
	/** Top-left of the first pill. */
	x: number;
	y: number;
	size: number;
	/** Pills that don't fit on a row start a new one. */
	maxWidth: number;
	/** Called with the total size once every pill is measured. */
	onSize?: (size: Size) => void;
}

const PILL_GAP = 8;

/** Lime-tinted tag pills, as in the mockup: height 2 × size, padding 0.85 × size. */
export function Pills({ items, x, y, size, maxWidth, onSize }: PillsProps) {
	const m = useMeasures();
	const ph = size * 2;
	const placed: { x: number; y: number; w: number }[] = [];
	let px = 0;
	let row = 0;
	let widest = 0;
	for (let i = 0; i < items.length; i++) {
		const pw = m.get(`p${i}`).w + size * 1.7;
		if (px > 0 && px + pw > maxWidth) {
			px = 0;
			row += 1;
		}
		placed.push({ x: px, y: row * (ph + PILL_GAP), w: pw });
		widest = Math.max(widest, px + pw);
		px += pw + PILL_GAP;
	}
	const ready = m.has(...items.map((_, i) => `p${i}`));
	const height = (row + 1) * ph + row * PILL_GAP;

	useEffect(() => {
		if (ready) onSize?.({ w: widest, h: height });
	}, [ready, widest, height, onSize]);

	return (
		<group visible={ready}>
			{items.map((item, i) => {
				const at = placed[i];
				return (
					<group key={item}>
						<RoundRect x={x + at.x} y={y + at.y} w={at.w} h={ph} r={ph / 2} tone="pillFill" />
						<RoundRect x={x + at.x} y={y + at.y} w={at.w} h={ph} r={ph / 2} tone="pillStroke" stroke={1} />
						<FaceText
							text={item}
							x={x + at.x + size * 0.85}
							y={y + at.y + ph / 2 + 0.5}
							size={size}
							font="in500"
							tone="lime"
							anchor="middle"
							onSize={m.on(`p${i}`)}
						/>
					</group>
				);
			})}
		</group>
	);
}

function setCursor(cursor: string) {
	document.body.style.cursor = cursor;
}

/** Opens a face link: web links in a new tab, mailto in place. */
export function openLink(href: string) {
	if (href.startsWith("mailto:")) window.location.href = href;
	else window.open(href, "_blank", "noopener,noreferrer");
}

/** Pointer travel (CSS px) above which a press counts as a drag, not a click. */
const CLICK_SLOP_PX = 8;

interface FaceLinkProps {
	/** The link's number on this face, matching its hidden HTML twin. */
	n: number;
	href: string;
	label: string;
	arrow?: ArrowKind;
	/** "text": x, y is the baseline start. "button": a lime pill, x, y its top-left. */
	variant?: "text" | "button";
	x: number;
	y: number;
	size: number;
	font: FontKey;
	tone: Tone;
	hoverTone: Tone;
	onSize?: (size: Size) => void;
}

const BUTTON = { h: 48, padX: 22 } as const;

/**
 * A clickable link on a face, with a hover colour, a press scale and the
 * keyboard focus ring. Its hit area is an invisible plane padded to a
 * comfortable size for fingers. Only the settled front block reacts.
 */
export function FaceLink({
	n,
	href,
	label,
	arrow,
	variant = "text",
	x,
	y,
	size,
	font,
	tone,
	hoverTone,
	onSize,
}: FaceLinkProps) {
	const { index, portrait, isActive } = useFace();
	const focused = useFaceStore((state) => state.focused === linkId(index, n));
	const [hover, setHover] = useState(false);
	const [pressed, setPressed] = useState(false);
	const m = useMeasures();

	const textW = m.get("label").w;
	const contentW = textW + (arrow ? arrowGap(size) + arrowWidth(size) : 0);
	const button = variant === "button";

	// The visible box, in face units.
	const box = button
		? { x, y, w: contentW + BUTTON.padX * 2, h: BUTTON.h }
		: { x, y: y - size * 0.95, w: contentW, h: size * 1.25 };
	const ready = m.has("label");

	useEffect(() => {
		if (ready) onSize?.({ w: box.w, h: box.h });
	}, [ready, box.w, box.h, onSize]);

	// A link on a block that turns away (or a pointer that never left) loses its hover.
	useFrame(() => {
		if ((hover || pressed) && !isActive()) {
			setHover(false);
			setPressed(false);
			if (document.body.style.cursor === "pointer") setCursor("");
		}
	});

	const minHit = portrait ? 50 : 40;
	const hitW = box.w + 16;
	const hitH = Math.max(box.h + 10, minHit);
	const cx = box.x + box.w / 2;
	const cy = box.y + box.h / 2;
	const textX = button ? x + BUTTON.padX : x;
	const textY = button ? y + BUTTON.h / 2 + 1 : y;
	const shown = hover ? hoverTone : tone;
	const textTone = button ? "ink" : shown;

	return (
		<group visible={ready}>
			<group position={[cx, -cy, 0]} scale={pressed ? 0.97 : 1}>
				<group position={[-cx, cy, 0]}>
					{button && (
						<RoundRect x={box.x} y={box.y} w={box.w} h={box.h} r={BUTTON.h / 2} tone={shown} />
					)}
					<FaceText
						text={label}
						x={textX}
						y={textY}
						size={size}
						font={font}
						tone={textTone}
						anchor={button ? "middle" : "baseline"}
						onSize={m.on("label")}
					/>
					{arrow && (
						<Arrow
							kind={arrow}
							x={textX + textW + arrowGap(size)}
							y={button ? textY + size * 0.36 : textY}
							size={size}
							tone={textTone}
						/>
					)}
				</group>
			</group>
			{focused && (
				<RoundRect
					x={box.x - 6}
					y={box.y - 6}
					w={box.w + 12}
					h={box.h + 12}
					r={button ? BUTTON.h / 2 + 6 : 8}
					tone="lime"
					stroke={2}
					layer={LAYER.focus}
				/>
			)}
			<mesh
				position={[cx, -cy, 0]}
				onPointerOver={(event) => {
					event.stopPropagation();
					if (!isActive()) return;
					setHover(true);
					setCursor("pointer");
				}}
				onPointerOut={() => {
					setHover(false);
					setPressed(false);
					if (document.body.style.cursor === "pointer") setCursor("");
				}}
				onPointerDown={(event) => {
					event.stopPropagation();
					if (isActive()) setPressed(true);
				}}
				onPointerUp={() => setPressed(false)}
				onClick={(event) => {
					event.stopPropagation();
					if (isActive() && event.delta <= CLICK_SLOP_PX) openLink(href);
				}}>
				<planeGeometry args={[hitW, hitH]} />
				<meshBasicMaterial visible={false} />
			</mesh>
		</group>
	);
}
