"use client";

import { useEffect } from "react";
import { type Link, mailto, type Section, sections } from "@/app/content/site";
import { requestGoTo } from "../scene/deckRequest";
import { useDeckStore } from "../scene/deckState";
import { linkId, useFaceStore } from "../scene/face/faceStore";
import { useIntroStore } from "../scene/introState";

/**
 * The block faces as plain HTML, visually hidden: real headings and links
 * for screen readers, search engines and the keyboard. Tabbing onto a link
 * turns the deck to its block and rings its 3D copy in lime. After a move
 * made some other way, focus goes to the new block's heading, so screen
 * readers announce where the deck went.
 */

const headingId = (index: number) => `section-${index}-heading`;

function HiddenLink({ index, n, link, external = true }: { index: number; n: number; link: Link; external?: boolean }) {
	const id = linkId(index, n);
	return (
		<a
			href={link.href}
			{...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
			onFocus={() => {
				requestGoTo(index);
				useFaceStore.setState({ focused: id });
			}}
			onBlur={() => {
				if (useFaceStore.getState().focused === id) useFaceStore.setState({ focused: null });
			}}>
			{link.label}
		</a>
	);
}

function SectionBody({ section, index }: { section: Section; index: number }) {
	const { face } = section;
	const heading = (text: string) => (
		<h2 id={headingId(index)} tabIndex={-1}>
			{text}
		</h2>
	);

	switch (face.kind) {
		case "hero":
			return (
				<>
					<h1 id={headingId(index)} tabIndex={-1}>
						Pravartak Ambhore
					</h1>
					<p>
						{face.role.before} {face.role.accent} {face.role.after}. {face.tagline}.
					</p>
					<p>{face.badge}.</p>
				</>
			);
		case "about":
			return (
				<>
					{heading(`${section.label}: ${face.heading}`)}
					{face.paragraphs.map((text) => (
						<p key={text}>{text}</p>
					))}
				</>
			);
		case "experience":
			return (
				<>
					{heading(`${section.label}: ${face.heading}`)}
					<ul>
						{face.roles.map((role) => (
							<li key={role.company}>
								<h3>
									{role.title}, {role.company}
								</h3>
								<p>{role.when}</p>
								<p>{role.summary}</p>
								<p>Stack: {role.stack.join(", ")}</p>
							</li>
						))}
					</ul>
				</>
			);
		case "project": {
			const { project } = face;
			return (
				<>
					{heading(`Project: ${project.title} (${project.year})`)}
					<p>{project.summary}</p>
					<p>Stack: {project.stack.join(", ")}</p>
					<ul>
						{project.links.map((link, n) => (
							<li key={link.href}>
								<HiddenLink index={index} n={n} link={{ ...link, label: `${project.title} ${link.label}` }} />
							</li>
						))}
					</ul>
				</>
			);
		}
		case "contact":
			return (
				<>
					{heading(face.heading)}
					<p>{face.text}</p>
					<ul>
						<li>
							<HiddenLink
								index={index}
								n={0}
								link={{ label: `Email ${face.email}`, href: mailto(face.email) }}
								external={false}
							/>
						</li>
						{face.links.map((link, i) => (
							<li key={link.href}>
								<HiddenLink index={index} n={i + 1} link={link} />
							</li>
						))}
					</ul>
				</>
			);
	}
}

export default function HiddenSections() {
	// After a move, focus the new block's heading, unless focus is somewhere
	// it should stay (the dots, the skip button, or already in that section).
	useEffect(
		() =>
			useDeckStore.subscribe((state, previous) => {
				if (state.target === previous.target) return;
				if (useIntroStore.getState().status !== "done") return;
				const active = document.activeElement;
				const inSection = active?.closest("[data-face-section]");
				const fromBody = active === null || active === document.body;
				const fromOtherSection =
					inSection instanceof HTMLElement && inSection.dataset.faceSection !== String(state.target);
				if (fromBody || fromOtherSection) {
					document.getElementById(headingId(state.target))?.focus({ preventScroll: true });
				}
			}),
		[],
	);

	return (
		<div className="sr-only">
			{sections.map((section, index) => (
				<section
					key={section.id || "hero"}
					data-face-section={index}
					aria-labelledby={headingId(index)}>
					<SectionBody section={section} index={index} />
				</section>
			))}
		</div>
	);
}
