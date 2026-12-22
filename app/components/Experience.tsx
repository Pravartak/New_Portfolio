import { CSSProperties } from "react";
import { experiences } from "../data/content";
import Reveal from "./Reveal";
import SectionLabel from "./SectionLabel";
import Tag from "./Tag";

export default function Experience() {
	return (
		<section id="experience" className="flex flex-col gap-3">
			<Reveal>
				<SectionLabel number="02." title="Experience" />
			</Reveal>
			<ol className="group/list flex flex-col gap-1">
				{experiences.map((experience, index) => (
					<li
						key={experience.company}
						className="group/row p-3 lg:p-6 lg:-mx-6 lg:hover:bg-surface lg:group-hover/list:opacity-50 lg:hover:opacity-100 transition-[opacity,background,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] rounded-2xl">
						<Reveal
							className="grid grid-cols-1 lg:grid-cols-[140px_minmax(0,1fr)] gap-6"
							position={index}
							animateSelf={false}>
							<span
								className="cascade-item text-xs text-muted font-mono"
								style={{ "--step": 0 } as CSSProperties}>
								{experience.dateRange}
							</span>
							<div className="flex flex-col gap-6">
								<h3
									className="cascade-item font-heading font-semibold text-2xl"
									style={{ "--step": 1 } as CSSProperties}>
									<span className="lg:group-hover/row:text-accent transition-[color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]">
										{experience.role} · {experience.company}
									</span>
								</h3>
								<p
									className="cascade-item"
									style={{ "--step": 2 } as CSSProperties}>
									{experience.description}
								</p>
								<div className="flex gap-3 flex-wrap">
									{experience.stack?.map((stack, index) => (
										<Tag key={stack} tagName={stack} step={3 + index} />
									))}
								</div>
							</div>
						</Reveal>
					</li>
				))}
			</ol>
			<Reveal>
				<a
					href="#"
					target="_blank"
					rel="noopener noreferrer"
					className="font-heading font-semibold text-accent">
					View full résumé →
				</a>
			</Reveal>
		</section>
	);
}
