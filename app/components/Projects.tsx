import SectionLabel from "./SectionLabel";
import { projects } from "../data/content";
import Image from "next/image";
import Tag from "./Tag";
import Reveal from "./Reveal";
import { CSSProperties } from "react";

export default function Projects() {
	return (
		<section id="projects" className="flex flex-col gap-3">
			<Reveal>
				<SectionLabel number="03." title="Projects" />
			</Reveal>
			<div className="grid lg:grid-cols-2 grid-cols-1 gap-4">
				{projects.map((project, index) => (
					<Reveal
						key={project.title}
						className={`flex flex-col ${project.featured ? "lg:col-span-2" : ""}`}
						slide="0px"
						position={index}>
						<a
							href={project.liveLink}
							target="_blank"
							rel="noopener noreferrer"
							className={`group flex flex-col flex-1 bg-surface p-5 rounded-xl gap-4 transition-[translate,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] border border-border lg:hover:border-accent lg:focus-visible:border-accent lg:hover:-translate-y-1 lg:focus-visible:-translate-y-1 lg:hover:shadow-glow lg:focus-visible:shadow-glow`}>
							<div className="relative aspect-video w-full">
								<Image
									src={project.screenshot}
									fill
									alt={`Screenshot of ${project.title}`}
									className="cascade-item object-contain"
									style={{ "--step": 1 } as CSSProperties}
									sizes={
										project.featured
											? "(max-width: 1023px) calc(100vw - 80px), (max-width: 1279px) calc(100vw - 640px), 640px"
											: "(max-width: 1023px) calc(100vw - 80px), (max-width: 1279px) calc(50vw - 348px), 292px"
									}
									loading="eager"
								/>
							</div>
							<div className="flex justify-between">
								<h3
									className="cascade-item font-heading text-2xl font-semibold"
									style={{ "--step": 2 } as CSSProperties}>
									<span className="lg:group-hover:text-accent lg:group-focus-visible:text-accent transition-[color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]">
										{project.title}
									</span>
								</h3>
								<p
									className="cascade-item"
									style={{ "--step": 3 } as CSSProperties}>
									{project.year}
								</p>
							</div>
							<p
								className="cascade-item"
								style={{ "--step": 4 } as CSSProperties}>
								{project.summary}
							</p>
							<div className="flex gap-3 flex-wrap">
								{project.stack?.map((stack, index) => (
									<Tag key={stack} tagName={stack} step={5 + index} />
								))}
							</div>
						</a>
					</Reveal>
				))}
			</div>
			<Reveal>
				<a
					href="https://github.com/Pravartak/"
					target="_blank"
					rel="noopener noreferrer"
					className="font-heading font-semibold text-accent">
					All projects →
				</a>
			</Reveal>
		</section>
	);
}
