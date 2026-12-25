"use client";

import { useTexture } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef } from "react";
import type { MeshBasicMaterial } from "three";
import { type Face, mailto, projectCount, projectNumber } from "@/app/content/site";
import { roundedRectGeometry } from "./faceGeometry";
import {
	FaceLink,
	FaceText,
	LAYER,
	Pills,
	RoundRect,
	Rule,
	useFace,
	useMeasures,
} from "./faceKit";

/**
 * One layout per kind of block, following the mockup's faceTexture(): the
 * same sizes and spacing, in face units (1000 wide on landscape blocks, 330
 * on portrait ones). Values are [landscape, portrait].
 */

type FaceOf<K extends Face["kind"]> = Extract<Face, { kind: K }>;

/** Margins shared by every face, from the mockup. */
function useFrameBox() {
	const { width, height, portrait } = useFace();
	const pad = width * 0.075;
	return {
		portrait,
		width,
		height,
		pad,
		top: height * 0.075,
		inner: width - pad * 2,
		maxW: Math.min(width - pad * 2, 660),
		/** Picks the landscape or portrait value. */
		pick: <T,>(landscape: T, portrait_: T) => (portrait ? portrait_ : landscape),
	};
}

/**
 * In development, warns when a face's content runs past its bottom margin,
 * so long copy is caught on the smallest screens.
 */
function useOverflowCheck(ready: boolean, bottom: number) {
	const { index, height, portrait } = useFace();
	useEffect(() => {
		if (process.env.NODE_ENV !== "development" || !ready) return;
		const limit = height * 0.95;
		if (bottom > limit) {
			console.warn(
				`[face] block ${index} (${portrait ? "portrait" : "landscape"}) overflows by ${Math.round(bottom - limit)} units`,
			);
		}
	}, [ready, bottom, index, height, portrait]);
}

/** Lowest point of text whose next baseline would be `next`. */
const textBottom = (next: number, size: number, lineHeight: number) =>
	next - size * lineHeight + size * 0.3;

/** Places links in a row from `x`, `gap` apart, given each one's width. */
function sideBySide<T>(items: readonly T[], x: number, gap: number, widthOf: (i: number) => number) {
	const placed: { link: T; x: number }[] = [];
	let at = x;
	for (const [i, link] of items.entries()) {
		placed.push({ link, x: at });
		at += widthOf(i) + gap;
	}
	return placed;
}

/** "01 About" and the like, at the top left. The label's baseline is top + 15. */
function SectionLabel({ number, name }: { number: string; name: string }) {
	const { pad, top } = useFrameBox();
	const m = useMeasures();
	return (
		<group visible={m.has("num")}>
			<FaceText text={number} x={pad} y={top + 15} size={15} font="in600" tone="lime" onSize={m.on("num")} />
			<FaceText text={name} x={pad + m.get("num").w + 10} y={top + 15} size={15} font="in400" tone="muted" />
		</group>
	);
}

export function HeroFace({ face }: { face: FaceOf<"hero"> }) {
	const { width, height, top, pad, pick } = useFrameBox();
	const m = useMeasures();

	// Badge: a lime-tinted pill with a dot, centred at the top.
	const badgeW = m.get("badge").w + 46;
	const badgeH = 32;
	const badgeX = width / 2 - badgeW / 2;

	// Role line: "before", a lime accent, then "after", centred together.
	// Measured at full size, then scaled down as a group if it's too wide.
	const roleSize = pick(26, 18);
	const gap = roleSize * 0.27;
	const before = m.get("before").w;
	const accent = m.get("accent").w;
	const after = m.get("after").w;
	const roleW = before + gap + accent + gap + after;
	const fit = Math.min(1, (width - pad * 2) / Math.max(roleW, 1));
	const roleY = height * pick(0.71, 0.68);
	const start = -roleW / 2;

	const ready = m.has("badge", "before", "accent", "after");

	return (
		<group visible={ready}>
			<RoundRect x={badgeX} y={top} w={badgeW} h={badgeH} r={badgeH / 2} tone="badgeFill" />
			<RoundRect x={badgeX} y={top} w={badgeW} h={badgeH} r={badgeH / 2} tone="badgeStroke" stroke={1} />
			<RoundRect x={badgeX + 14} y={top + badgeH / 2 - 4} w={8} h={8} r={4} tone="lime" layer={LAYER.text} />
			<FaceText
				text={face.badge}
				x={badgeX + 30}
				y={top + badgeH / 2 + 0.5}
				size={15}
				font="in500"
				tone="lime"
				anchor="middle"
				onSize={m.on("badge")}
			/>

			<group position={[width / 2, -roleY, 0]} scale={[fit, fit, 1]}>
				<FaceText text={face.role.before} x={start} y={0} size={roleSize} font="sg500" tone="text" onSize={m.on("before")} />
				<FaceText text={face.role.accent} x={start + before + gap} y={0} size={roleSize} font="sg500" tone="lime" onSize={m.on("accent")} />
				<FaceText text={face.role.after} x={start + before + gap + accent + gap} y={0} size={roleSize} font="sg500" tone="text" onSize={m.on("after")} />
			</group>
			<FaceText
				text={face.tagline}
				x={width / 2}
				y={roleY + pick(36, 26)}
				size={pick(17, 13)}
				font="in400"
				tone="muted"
				align="center"
			/>
		</group>
	);
}

export function AboutFace({ face }: { face: FaceOf<"about"> }) {
	const { pad, top, maxW, pick } = useFrameBox();
	const m = useMeasures();
	const headingSize = pick(46, 28);
	const bodySize = pick(18, 14.5);
	const keys = ["heading", ...face.paragraphs.map((_, i) => `p${i}`)];

	let y = top + 15 + pick(64, 44);
	const headingY = y;
	y += m.get("heading").h + 10;
	const paragraphs: { text: string; y: number }[] = [];
	for (const [i, text] of face.paragraphs.entries()) {
		paragraphs.push({ text, y });
		y += m.get(`p${i}`).h + 8;
	}
	const ready = m.has(...keys);
	useOverflowCheck(ready, textBottom(y - 8, bodySize, 1.6));

	return (
		<>
			<SectionLabel number="01" name="About" />
			<group visible={ready}>
				<FaceText text={face.heading} x={pad} y={headingY} size={headingSize} font="sg600" tone="text" maxWidth={maxW} lineHeight={1.1} onSize={m.on("heading")} />
				{paragraphs.map((p, i) => (
					<FaceText key={i} text={p.text} x={pad} y={p.y} size={bodySize} font="in400" tone="body" maxWidth={maxW} lineHeight={1.6} onSize={m.on(`p${i}`)} />
				))}
			</group>
		</>
	);
}

export function ExperienceFace({ face }: { face: FaceOf<"experience"> }) {
	const { pad, top, inner, width, maxW, portrait, pick } = useFrameBox();
	const m = useMeasures();
	const titleSize = pick(21, 17);
	const descSize = pick(16, 13.5);
	const pillSize = pick(13, 12);
	const pillH = pillSize * 2;
	const keys = ["heading", ...face.roles.flatMap((_, i) => [`t${i}`, `d${i}`, `s${i}`])];

	let y = top + 15 + pick(64, 44);
	const headingY = y;
	y += m.get("heading").h - 10;

	const rows = [];
	for (const [i, role] of face.roles.entries()) {
		const ruleY = y;
		y += 30;
		const whenY = y;
		let cx = pad + inner * 0.24;
		if (portrait) {
			y += 22;
			cx = pad;
		}
		const titleY = y;
		let yy = y + m.get(`t${i}`).h;
		const descY = yy + 2;
		yy = descY + m.get(`d${i}`).h;
		const pillsY = yy - 8;
		const extraRows = Math.max(0, m.get(`s${i}`).h - pillH);
		const bottom = pillsY + Math.max(m.get(`s${i}`).h, pillH);
		y = yy + 34 + extraRows;
		rows.push({ role, ruleY, whenY, cx, titleY, descY, pillsY, bottom });
	}

	const ready = m.has(...keys);
	useOverflowCheck(ready, rows.at(-1)?.bottom ?? 0);

	return (
		<>
			<SectionLabel number="02" name="Experience" />
			<group visible={ready}>
				<FaceText text={face.heading} x={pad} y={headingY} size={pick(46, 28)} font="sg600" tone="text" maxWidth={maxW} lineHeight={1.1} onSize={m.on("heading")} />
				{rows.map((row, i) => {
					const columnW = width - pad - row.cx;
					return (
						<group key={row.role.company}>
							<Rule x={pad} y={row.ruleY} w={inner} />
							<FaceText text={row.role.when} x={pad} y={row.whenY} size={pick(14, 12.5)} font="in400" tone="subtle" />
							<FaceText text={`${row.role.title} · ${row.role.company}`} x={row.cx} y={row.titleY} size={titleSize} font="sg600" tone="text" maxWidth={columnW} lineHeight={1.25} onSize={m.on(`t${i}`)} />
							<FaceText text={row.role.summary} x={row.cx} y={row.descY} size={descSize} font="in400" tone="muted" maxWidth={columnW} lineHeight={1.5} onSize={m.on(`d${i}`)} />
							<Pills items={row.role.stack} x={row.cx} y={row.pillsY} size={pillSize} maxWidth={columnW} onSize={m.on(`s${i}`)} />
						</group>
					);
				})}
			</group>
		</>
	);
}

/** A project screenshot with rounded corners. UVs span the frame, so the image must be 16:9 like it. */
function Screenshot({ src, x, y, w, h, r }: { src: string; x: number; y: number; w: number; h: number; r: number }) {
	const texture = useTexture(src);
	const { images } = useFace();
	const material = useRef<MeshBasicMaterial>(null);
	const geometry = useMemo(() => roundedRectGeometry(w, h, r), [w, h, r]);
	useEffect(() => () => geometry.dispose(), [geometry]);
	useEffect(() => {
		const m = material.current;
		if (!m) return;
		images.add(m);
		return () => {
			images.delete(m);
		};
	}, [images]);
	return (
		<mesh geometry={geometry} position={[x, -y, 0]} renderOrder={LAYER.stroke}>
			<meshBasicMaterial ref={material} map={texture} transparent depthWrite={false} />
		</mesh>
	);
}

export function ProjectFace({ face }: { face: FaceOf<"project"> }) {
	const { pad, top, inner, width, portrait, pick } = useFrameBox();
	const m = useMeasures();
	const { project } = face;
	const n = projectNumber(project);

	const frameY = top + 15 + pick(30, 22);
	const frameW = portrait ? inner : inner * 0.52;
	const frameH = (frameW * 9) / 16;
	const cx = portrait ? pad : pad + frameW + inner * 0.05;
	const columnW = width - pad - cx;
	const titleSize = pick(30, 21);
	const descSize = pick(16.5, 14);
	const pillSize = pick(13, 12);
	const linkSize = pick(16, 14);

	const titleY = portrait ? frameY + frameH + 36 : frameY + 28;
	const descY = titleY + m.get("title").h + pick(12, 6);
	const descEnd = descY + m.get("desc").h;
	const pillsY = descEnd - 6;
	const extraRows = Math.max(0, m.get("stack").h - pillSize * 2);
	const linksY = descEnd + pick(52, 44) + extraRows;

	// Links sit side by side, 26 apart.
	const links = sideBySide(project.links, cx, 26, (i) => m.get(`l${i}`).w);

	const ready = m.has("title", "desc", "stack", ...project.links.map((_, i) => `l${i}`));
	useOverflowCheck(ready, Math.max(linksY + linkSize * 0.3, portrait ? 0 : frameY + frameH));

	return (
		<>
			<SectionLabel number="03" name="Projects" />
			<FaceText text={`${n} / ${projectCount}`} x={width - pad} y={top + 15} size={15} font="in400" tone="body" align="right" />

			<RoundRect x={pad} y={frameY} w={frameW} h={frameH} r={12} tone="frame" />
			<Suspense fallback={null}>
				<Screenshot src={project.image} x={pad} y={frameY} w={frameW} h={frameH} r={12} />
			</Suspense>
			<RoundRect x={pad} y={frameY} w={frameW} h={frameH} r={12} tone="frameBorder" stroke={1} layer={LAYER.text} />

			<group visible={ready}>
				<FaceText text={project.title} x={cx} y={titleY} size={titleSize} font="sg600" tone="text" maxWidth={columnW - 50} lineHeight={1.1} onSize={m.on("title")} />
				<FaceText text={project.year} x={width - pad} y={titleY} size={13} font="in400" tone="muted" align="right" />
				<FaceText text={project.summary} x={cx} y={descY} size={descSize} font="in400" tone="body" maxWidth={columnW} lineHeight={1.55} onSize={m.on("desc")} />
				<Pills items={project.stack} x={cx} y={pillsY} size={pillSize} maxWidth={columnW} onSize={m.on("stack")} />
				{links.map(({ link, x }, i) => (
					<FaceLink key={link.href} n={i} href={link.href} label={link.label} arrow="up-right" x={x} y={linksY} size={linkSize} font="in500" tone="lime" hoverTone="text" onSize={m.on(`l${i}`)} />
				))}
			</group>
		</>
	);
}

export function ContactFace({ face }: { face: FaceOf<"contact"> }) {
	const { pad, top, maxW, portrait, pick } = useFrameBox();
	const m = useMeasures();
	const headingSize = pick(64, 32);
	const bodySize = pick(18, 14.5);
	const linkSize = pick(16, 14);
	const linkGap = pick(26, 16);

	// Portrait blocks break the heading before its last word.
	const words = face.heading.split(" ");
	const lines = portrait ? [words.slice(0, -1).join(" "), words.at(-1) ?? ""] : [face.heading];

	const firstLineY = top + 15 + pick(84, 54);
	const lineYs = lines.map((_, i) => firstLineY + i * headingSize * 1.02);
	const lastLineY = lineYs[lineYs.length - 1];
	const y = lastLineY;
	const textY = y + pick(46, 40);
	const buttonY = textY + m.get("text").h + 6;
	const linksY = buttonY + pick(92, 80);

	const links = sideBySide(face.links, pad, linkGap, (i) => m.get(`l${i}`).w);

	const lastKey = `h${lines.length - 1}`;
	const ready = m.has(lastKey, "text", "email", ...face.links.map((_, i) => `l${i}`));
	useOverflowCheck(ready, linksY + linkSize * 0.3);

	return (
		<>
			<SectionLabel number="04" name="Contact" />
			<group visible={ready}>
				{lines.map((line, i) => (
					<FaceText key={line} text={line} x={pad} y={lineYs[i]} size={headingSize} font="sg600" tone="text" onSize={m.on(`h${i}`)} />
				))}
				<FaceText text="." x={pad + m.get(lastKey).w} y={lastLineY} size={headingSize} font="sg600" tone="lime" />
				<FaceText text={face.text} x={pad} y={textY} size={bodySize} font="in400" tone="body" maxWidth={maxW} lineHeight={1.55} onSize={m.on("text")} />
				<FaceLink n={0} variant="button" href={mailto(face.email)} label={face.email} arrow="right" x={pad} y={buttonY} size={pick(16, 14)} font="in600" tone="lime" hoverTone="limeBright" onSize={m.on("email")} />
				{links.map(({ link, x }, i) => (
					<FaceLink key={link.href} n={i + 1} href={link.href} label={link.label} arrow="up-right" x={x} y={linksY} size={linkSize} font="in500" tone="text" hoverTone="lime" onSize={m.on(`l${i}`)} />
				))}
			</group>
		</>
	);
}
