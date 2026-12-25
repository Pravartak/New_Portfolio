import { BufferGeometry, Float32BufferAttribute, Path, Shape, ShapeGeometry } from "three";

/**
 * Flat shapes for the block faces, in face units. Every shape starts at its
 * top-left corner (0, 0) and runs right (+x) and down (−y), matching the
 * face layout, where y grows downward.
 */

function roundedRect(path: Path, x: number, y: number, w: number, h: number, r: number) {
	const radius = Math.min(r, w / 2, h / 2);
	// y is negated: the shape goes downward from its top edge.
	path.moveTo(x + radius, -y);
	path.lineTo(x + w - radius, -y);
	path.quadraticCurveTo(x + w, -y, x + w, -y - radius);
	path.lineTo(x + w, -y - h + radius);
	path.quadraticCurveTo(x + w, -y - h, x + w - radius, -y - h);
	path.lineTo(x + radius, -y - h);
	path.quadraticCurveTo(x, -y - h, x, -y - h + radius);
	path.lineTo(x, -y - radius);
	path.quadraticCurveTo(x, -y, x + radius, -y);
	return path;
}

/**
 * A rounded rectangle, filled, or with `stroke` an outline that wide.
 * UVs run 0 → 1 across the rectangle, so a texture fills it exactly.
 */
export function roundedRectGeometry(w: number, h: number, r: number, stroke?: number) {
	const shape = roundedRect(new Shape(), 0, 0, w, h, r) as Shape;
	if (stroke) {
		shape.holes.push(roundedRect(new Path(), stroke, stroke, w - stroke * 2, h - stroke * 2, r - stroke));
	}
	const geometry = new ShapeGeometry(shape, 8);
	const position = geometry.getAttribute("position");
	const uv = geometry.getAttribute("uv");
	for (let i = 0; i < position.count; i++) {
		uv.setXY(i, position.getX(i) / w, 1 + position.getY(i) / h);
	}
	uv.needsUpdate = true;
	return geometry;
}

type Point = readonly [number, number];

/**
 * Straight strokes of width `width`, each from one point to another, with
 * square ends. Points use face units with y growing downward.
 */
export function strokeGeometry(segments: readonly (readonly [Point, Point])[], width: number) {
	const positions: number[] = [];
	const half = width / 2;
	for (const [[ax, ay], [bx, by]] of segments) {
		const length = Math.hypot(bx - ax, by - ay) || 1;
		// Unit direction, and its perpendicular, both scaled to half the width.
		const dx = ((bx - ax) / length) * half;
		const dy = ((by - ay) / length) * half;
		const corners: Point[] = [
			[ax - dx - dy, ay - dy + dx],
			[bx + dx - dy, by + dy + dx],
			[bx + dx + dy, by + dy - dx],
			[ax - dx + dy, ay - dy - dx],
		];
		for (const i of [0, 1, 2, 0, 2, 3]) positions.push(corners[i][0], -corners[i][1], 0);
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
	return geometry;
}
