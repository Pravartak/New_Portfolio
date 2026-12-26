import { sections } from "@/app/content/site";

const hero = sections[0].face;

/**
 * The hero as plain HTML, shown from the first paint until the 3D intro
 * starts (or until FlatSite has loaded), so the page never sits blank while
 * three.js downloads. It waits a second before fading in, so on fast devices
 * the intro starts first and the name isn't revealed twice. It fades out
 * quickly once `hidden` turns true, so it doesn't cover the intro. Screen
 * readers skip it: HiddenSections (3D) and FlatSite carry the same text.
 */
export default function HeroPlaceholder({ hidden = false }: { hidden?: boolean }) {
	if (hero.kind !== "hero") return null;

	return (
		<div
			aria-hidden
			className={`pointer-events-none fixed inset-0 flex items-center justify-center bg-[#040506] px-6 text-center transition-opacity duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${hidden ? "opacity-0" : "opacity-100"}`}>
			{/* The background shows at once; only the text waits. */}
			<div className="flex animate-[placeholder-in_700ms_cubic-bezier(0.22,1,0.36,1)_1s_both] flex-col items-center gap-5">
				<p className="flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3.5 py-1.5 text-[13px] text-accent">
					<span className="size-1.5 rounded-full bg-accent" />
					{hero.badge}
				</p>
				<p className="font-heading text-[clamp(2.6rem,9vw,6.5rem)] leading-[1.02] font-semibold text-[#D6FA9C] [text-shadow:0_0_28px_rgba(184,242,92,0.45)]">
					Pravartak Ambhore
				</p>
				<p className="font-heading text-[clamp(1.1rem,2.4vw,1.6rem)] font-medium text-heading">
					{hero.role.before} <span className="text-accent">{hero.role.accent}</span> {hero.role.after}
				</p>
				<p className="text-[clamp(0.85rem,1.4vw,1.05rem)] text-muted">{hero.tagline}</p>
			</div>
		</div>
	);
}
