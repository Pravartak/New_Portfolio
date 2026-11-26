import { experiences } from "../data/content";
import SectionLabel from "./SectionLabel";

export default function Experience() {
	return (
		<section id="experience" className="flex flex-col gap-3">
			<SectionLabel number="02." title="Experience" />
			<ol className="group/list flex flex-col gap-1">
				{experiences.map((experience) => (
					<li
						key={experience.company}
						className="group/row grid grid-cols-1 lg:grid-cols-[140px_minmax(0,1fr)] gap-6 p-3 lg:p-6 lg:-mx-6 lg:hover:bg-surface lg:group-hover/list:opacity-50 lg:hover:opacity-100 transition-[opacity,background,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] rounded-2xl">
						<span className="text-xs text-muted font-mono">
							{experience.dateRange}
						</span>
						<div className="flex flex-col gap-6">
							<h3 className="font-heading font-semibold text-2xl lg:group-hover/row:text-accent transition-[color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]">
								{experience.role} · {experience.company}
							</h3>
							<p>{experience.description}</p>
							<div className="flex gap-3 flex-wrap">
								{experience.stack?.map((stack) => (
										<div
											key={stack}
											className="text-xs rounded-full px-3 py-1 w-max font-mono bg-accent-tint text-accent">
											{stack}
										</div>
									))}
							</div>
						</div>
					</li>
				))}
			</ol>
			<a href="#" className="font-heading font-semibold text-accent">
				View full résumé →
			</a>
		</section>
	);
}
