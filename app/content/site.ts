// All text and links for the 3D site live here, so content changes never
// touch the 3D code. Every block's face (scene/face/) and the hidden HTML
// copy for keyboards, screen readers and search engines (ui/HiddenSections)
// both read from this file. The text comes from the old 2D site
// (app/data/content.ts), shortened where a block can't hold it.

export interface Link {
	label: string;
	href: string;
}

export interface Role {
	when: string;
	title: string;
	company: string;
	/** One line of impact. */
	summary: string;
	stack: string[];
}

export interface Project {
	title: string;
	year: string;
	summary: string;
	stack: string[];
	/** Screenshot in /public, 16:9. */
	image: string;
	links: Link[];
}

export type Face =
	| {
			kind: "hero";
			badge: string;
			/** Shown as `before`, a lime `accent`, then `after`. */
			role: { before: string; accent: string; after: string };
			tagline: string;
	  }
	| { kind: "about"; heading: string; paragraphs: string[] }
	| { kind: "experience"; heading: string; roles: Role[] }
	| { kind: "project"; project: Project }
	| { kind: "contact"; heading: string; text: string; email: string; links: Link[] };

export interface Section {
	/** URL hash without the '#'; the hero has none. */
	id: string;
	/** Shown above the dots and in their aria-labels. */
	label: string;
	face: Face;
}

/** Subject line for the email button. */
export const EMAIL_SUBJECT = "Let's build something";

const projects: Project[] = [
	{
		title: "IdeaMatcher",
		year: "2025",
		summary:
			"IdeaMatcher is a platform designed to help developers find teammates, collaborate on projects, and connect with people who share similar interests.",
		stack: ["Next.js", "TypeScript", "Firebase"],
		image: "/IdeaMatcher.webp",
		links: [
			{ label: "Live", href: "https://idea-matcher.vercel.app" },
			{ label: "GitHub", href: "https://github.com/Pravartak/IdeaMatcher-Showcase" },
		],
	},
	{
		title: "URJA Annual Fest",
		year: "2026",
		summary:
			"URJA is my college's annual fest that is organized by a college committee. I was tasked to create a platform for this annual event to promote this fest and manage registrations online.",
		stack: ["Next.js", "TypeScript", "Firebase"],
		image: "/URJA.webp",
		links: [
			{ label: "Live", href: "https://urja-fest.vercel.app" },
			{ label: "GitHub", href: "https://github.com/Pravartak/Urja_Fest" },
		],
	},
	{
		title: "ERP System",
		year: "2026",
		summary:
			"An ERP for a company to help them manage their product stocks and analyze sales over the time. This web app uses Express for authentication and MongoDB for database.",
		stack: ["React.js", "JavaScript", "Express.js", "MongoDB"],
		image: "/ERP_System.webp",
		links: [
			{ label: "Live", href: "https://erp-management-system-rho.vercel.app" },
			{ label: "GitHub", href: "https://github.com/Pravartak/erp-management-system" },
		],
	},
];

export const sections: readonly Section[] = [
	{
		id: "",
		label: "Home",
		face: {
			kind: "hero",
			badge: "Available for work",
			role: { before: "Full-stack developer", accent: "&", after: "founder" },
			tagline: "Deploying dreams IRL",
		},
	},
	{
		id: "about",
		label: "About",
		face: {
			kind: "about",
			heading: "Ideas, made real.",
			paragraphs: [
				"Hello there! I'm Pravartak, a developer who loves turning ideas into something real. It started with curiosity about how websites actually work, and turned into a passion for building, experimenting and learning.",
				"Right now I'm building IdeaMatcher, a platform that helps developers find teammates, collaborate on projects and connect with people who share their interests.",
			],
		},
	},
	{
		id: "experience",
		label: "Experience",
		face: {
			kind: "experience",
			heading: "Where I've built.",
			roles: [
				{
					when: "Aug 2026 – Present",
					title: "Web Developer",
					company: "APT Solution",
					summary:
						"Built a website for a coaching center and made a Shopify storefront's experience better.",
					stack: ["HTML", "JavaScript", "Astro.js", "Tailwind CSS"],
				},
				{
					when: "Apr 2026 – May 2026",
					title: "Full-stack Developer",
					company: "Skybrisk",
					summary: "Built an end-to-end ERP for managing stock, products and bills.",
					stack: ["HTML", "CSS", "TypeScript", "Express.js", "MongoDB"],
				},
			],
		},
	},
	{ id: "projects", label: projects[0].title, face: { kind: "project", project: projects[0] } },
	{ id: "project-2", label: projects[1].title, face: { kind: "project", project: projects[1] } },
	{ id: "project-3", label: projects[2].title, face: { kind: "project", project: projects[2] } },
	{
		id: "contact",
		label: "Contact",
		face: {
			kind: "contact",
			heading: "Let's build something",
			text: "Got a dream that needs deploying? I take on freelance projects. My inbox is open.",
			email: "pravartakambhore@gmail.com",
			links: [
				{ label: "GitHub", href: "https://github.com/Pravartak/" },
				{ label: "LinkedIn", href: "https://www.linkedin.com/in/pravartak-ambhore-9bb8a3295" },
				{ label: "X", href: "https://x.com/ZenPravartak" },
			],
		},
	},
];

/** Number of project blocks, for the "1 / 3" counters. */
export const projectCount = projects.length;

/** Position of a project among the project blocks, from 1. */
export function projectNumber(project: Project) {
	return projects.indexOf(project) + 1;
}

export function mailto(email: string) {
	return `mailto:${email}?subject=${encodeURIComponent(EMAIL_SUBJECT)}`;
}
