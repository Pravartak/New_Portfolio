import { BufferGeometry, Float32BufferAttribute, Shape } from "three";

/**
 * An iPhone-style slab: a rounded-rectangle outline with flat front and back
 * faces, and edges softened by a small fillet so they aren't knife-sharp.
 *
 * The side wall is built from the outline swept along a profile (a quarter
 * circle at the back, a straight wall, a quarter circle at the front), with
 * smooth normals. UVs map the front face to 0–1 so a texture can sit on it.
 */
export function slabGeometry(
	w: number,
	h: number,
	d: number,
	r: number,
	fillet: number,
): BufferGeometry {
	const x = -w / 2;
	const y = -h / 2;
	const outline = new Shape();
	outline.moveTo(x + r, y);
	outline.lineTo(x + w - r, y);
	outline.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
	outline.lineTo(x + w, y + h - r);
	outline.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
	outline.lineTo(x + r, y + h);
	outline.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
	outline.lineTo(x, y + r);
	outline.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);

	// Evenly spaced points around the outline; the last one repeats the first.
	const points = outline.getSpacedPoints(480);
	points.pop();
	const count = points.length;

	// Outward 2D normal at each outline point.
	const outlineNormals = points.map((_, i) => {
		const prev = points[(i - 1 + count) % count];
		const next = points[(i + 1) % count];
		const tx = next.x - prev.x;
		const ty = next.y - prev.y;
		const length = Math.hypot(tx, ty) || 1;
		return [ty / length, -tx / length] as const;
	});

	// Profile rings from back to front: [inset, z, normal scale, normal z].
	const STEPS = 5;
	const profile: [number, number, number, number][] = [];
	for (let k = 0; k <= STEPS; k++) {
		const t = (Math.PI / 2) * (1 - k / STEPS);
		profile.push([
			fillet * (1 - Math.cos(t)),
			-d / 2 + fillet - fillet * Math.sin(t),
			Math.cos(t),
			-Math.sin(t),
		]);
	}
	for (let k = 0; k <= STEPS; k++) {
		const t = (Math.PI / 2) * (k / STEPS);
		profile.push([
			fillet * (1 - Math.cos(t)),
			d / 2 - fillet + fillet * Math.sin(t),
			Math.cos(t),
			Math.sin(t),
		]);
	}

	const positions: number[] = [];
	const normals: number[] = [];
	const uvs: number[] = [];
	const indices: number[] = [];
	const addVertex = (
		px: number,
		py: number,
		pz: number,
		nx: number,
		ny: number,
		nz: number,
	) => {
		positions.push(px, py, pz);
		normals.push(nx, ny, nz);
		uvs.push(px / w + 0.5, py / h + 0.5);
	};

	for (const [inset, z, scale, nz] of profile) {
		for (let i = 0; i < count; i++) {
			const [nx, ny] = outlineNormals[i];
			addVertex(
				points[i].x - nx * inset,
				points[i].y - ny * inset,
				z,
				nx * scale,
				ny * scale,
				nz,
			);
		}
	}

	// Side wall: join each ring to the next.
	const rings = profile.length;
	for (let k = 0; k < rings - 1; k++) {
		for (let i = 0; i < count; i++) {
			const j = (i + 1) % count;
			const b0 = k * count + i;
			const b1 = k * count + j;
			const f0 = (k + 1) * count + i;
			const f1 = (k + 1) * count + j;
			indices.push(b0, b1, f1, b0, f1, f0);
		}
	}

	// Flat caps: a fan from the centre of the back and front faces.
	const backCentre = positions.length / 3;
	addVertex(0, 0, -d / 2, 0, 0, -1);
	const frontCentre = positions.length / 3;
	addVertex(0, 0, d / 2, 0, 0, 1);
	const lastRing = (rings - 1) * count;
	for (let i = 0; i < count; i++) {
		const j = (i + 1) % count;
		indices.push(frontCentre, lastRing + i, lastRing + j);
		indices.push(backCentre, j, i);
	}

	const geometry = new BufferGeometry();
	geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
	geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
	geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
	geometry.setIndex(indices);
	return geometry;
}
