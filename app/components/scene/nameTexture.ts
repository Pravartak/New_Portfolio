import { CanvasTexture } from "three";
import type { BlockMode } from "./constants";

/**
 * Draws the name in white Space Grotesk on a transparent canvas. The shader
 * only reads the alpha, using it as the shape of the engraving.
 */
export function nameTexture(
	lines: readonly string[],
	mode: BlockMode,
	fontFamily: string,
	anisotropy: number,
) {
	const canvas = document.createElement("canvas");
	canvas.width = 2048;
	canvas.height = mode === "portrait" ? 1024 : 420;
	const ctx = canvas.getContext("2d")!;
	ctx.fillStyle = "#fff";
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";

	// Start large, then shrink so the longest line fills 95% of the width.
	let size = mode === "portrait" ? 420 : 300;
	ctx.font = `700 ${size}px ${fontFamily}`;
	const widest = Math.max(...lines.map((line) => ctx.measureText(line).width));
	size *= Math.min(1, (canvas.width * 0.95) / widest);
	ctx.font = `700 ${size}px ${fontFamily}`;

	if (lines.length === 1) {
		// Nudged down slightly: "middle" sits a touch high for this font.
		ctx.fillText(lines[0], canvas.width / 2, canvas.height / 2 + size * 0.04);
	} else {
		ctx.fillText(lines[0], canvas.width / 2, canvas.height * 0.3);
		ctx.fillText(lines[1], canvas.width / 2, canvas.height * 0.74);
	}

	const texture = new CanvasTexture(canvas);
	texture.anisotropy = anisotropy;
	return { texture, width: canvas.width, height: canvas.height };
}
