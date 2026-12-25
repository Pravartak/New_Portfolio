import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { sections } from "@/app/content/site";

// The link preview shown when the site is shared (WhatsApp, LinkedIn, X...).
// It's rendered once at build time from the same content as the hero, in the
// hero's look: near-black, lime-glow name. The fonts are the woff files the
// 3D faces use; the image renderer reads woff but not woff2.

export const alt = "Pravartak Ambhore, full-stack developer and founder";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ACCENT = "#B8F25C";

const font = (file: string) => readFile(join(process.cwd(), "public/fonts", file));

// Read at module load, as in the Next.js docs: an async file read inside the
// handler would stop Cache Components from prerendering the image.
const [grotesk600, grotesk500, inter400] = await Promise.all([
	font("space-grotesk-latin-600-normal.woff"),
	font("space-grotesk-latin-500-normal.woff"),
	font("inter-latin-400-normal.woff"),
]);

export default async function Image() {
	const hero = sections[0].face;
	if (hero.kind !== "hero") throw new Error("sections[0] must be the hero");
	const projects: string[] = [];
	for (const section of sections) {
		if (section.face.kind === "project") projects.push(section.face.project.title);
	}

	return new ImageResponse(
		(
			<div
				style={{
					width: "100%",
					height: "100%",
					display: "flex",
					flexDirection: "column",
					alignItems: "center",
					justifyContent: "center",
					background: "#040506",
					backgroundImage:
						"radial-gradient(ellipse 60% 45% at 50% 48%, rgba(184,242,92,0.16), rgba(4,5,6,0) 70%)",
					fontFamily: "Inter",
					position: "relative",
				}}>
				<div
					style={{
						position: "absolute",
						top: 48,
						left: 64,
						display: "flex",
						fontFamily: "Space Grotesk",
						fontWeight: 600,
						fontSize: 34,
						color: "#F2F3F5",
					}}>
					PA<span style={{ color: ACCENT }}>.</span>
				</div>

				<div
					style={{
						display: "flex",
						alignItems: "center",
						gap: 12,
						padding: "10px 22px",
						borderRadius: 999,
						border: "1px solid rgba(184,242,92,0.35)",
						background: "rgba(184,242,92,0.10)",
						color: ACCENT,
						fontSize: 24,
					}}>
					<div style={{ width: 10, height: 10, borderRadius: 999, background: ACCENT }} />
					{hero.badge}
				</div>

				<div
					style={{
						marginTop: 30,
						fontFamily: "Space Grotesk",
						fontWeight: 600,
						fontSize: 112,
						lineHeight: 1,
						color: "#D6FA9C",
						textShadow: "0 0 36px rgba(184,242,92,0.5)",
					}}>
					Pravartak Ambhore
				</div>

				<div
					style={{
						marginTop: 30,
						display: "flex",
						gap: 12,
						fontFamily: "Space Grotesk",
						fontWeight: 500,
						fontSize: 40,
						color: "#F2F3F5",
					}}>
					<span>{hero.role.before}</span>
					<span style={{ color: ACCENT }}>{hero.role.accent}</span>
					<span>{hero.role.after}</span>
				</div>

				<div style={{ marginTop: 14, fontSize: 28, color: "#9AA0AB" }}>{hero.tagline}</div>

				<div
					style={{
						position: "absolute",
						bottom: 48,
						display: "flex",
						gap: 18,
						fontSize: 22,
						color: "#8C929D",
					}}>
					{projects.map((title, i) => (
						<span key={title} style={{ display: "flex", gap: 18 }}>
							{i > 0 && <span style={{ color: ACCENT }}>·</span>}
							{title}
						</span>
					))}
				</div>
			</div>
		),
		{
			...size,
			fonts: [
				{ name: "Space Grotesk", data: grotesk600, weight: 600, style: "normal" },
				{ name: "Space Grotesk", data: grotesk500, weight: 500, style: "normal" },
				{ name: "Inter", data: inter400, weight: 400, style: "normal" },
			],
		},
	);
}
