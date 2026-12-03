type About = string[];

type Experience = {
	dateRange: string;
	role: string;
	company: string;
	description: string;
	stack?: string[];
};

type Project = {
	title: string;
	year: string;
	summary: string;
	featured?: boolean;
	stack?: string[];
	screenshot: string;
	liveLink: string;
	githubLink?: string;
};

type Contact = {
	heading: string;
	availableServices: string;
	email: string;
};

export const about: About = [
	"Hello there! I'm Pravartak and I am a developer who loves turning ideas into something real. My journey into web development started with curiosity about how websites actually work and how people build things on the internet. That curiosity eventually turned into a passion for coding, experimenting with new technologies, and creating things of my own. I enjoy learning by building, solving problems, and exploring how technology can bring even the simplest ideas to life.",
	"Right now, I'm focused on building IdeaMatcher, a platform designed to help developers find teammates, collaborate on projects, and connect with people who share similar interests. I'm also exploring new technologies, experimenting with different ideas, and constantly trying to improve the way I build software. I love working on projects that challenge me to learn something new and push beyond what I already know.",
	"When I'm away from my keyboard, you'll probably find me enjoying music, getting lost in a good game, exploring random ideas, or simply spending time with people who matter to me. I enjoy the little things, meaningful conversations, and moments that make life feel a little less predictable.",
];

export const experiences: Experience[] = [
	{
		dateRange: "Aug 2026 - Present",
		role: "Web Developer",
		company: "APT Solution",
		description:
			"APT Solution is a great company which focuses on learning by building. During this internship, I worked on a website for a coaching center and a Shopify storefront making their experiences better.",
		stack: ["HTML", "JavaScript", "Astro.js", "Tailwind CSS"]
	},
	{
		dateRange: "Apr 2026 - May 2026",
		role: "Full-stack Developer",
		company: "Skybrisk",
		description:
			"At Skybrisk I learned how full-stack web applications work behind the scenes; I was given a task of creating an end-to-end ERP which featured managing of stocks, products, and bills for the same.",
		stack: ["HTML", "CSS", "TypeScript", "Express.js", "MongoDB"]
	},
];

export const projects: Project[] = [
	{
		title: "IdeaMatcher",
		year: "2025",
		summary:
			"IdeaMatcher is a platform designed to help developers find teammates, collaborate on projects, and connect with people who share similar interests.",
		featured: true,
		screenshot: "/IdeaMatcher.png",
		stack: ["Next.js", "TypeScript", "Firebase"],
		liveLink: "https://idea-matcher.vercel.app",
		githubLink: "https://github.com/Pravartak/IdeaMatcher-Showcase",
	},
	{
		title: "URJA Annual Fest",
		year: "2026",
		summary:
			"URJA is my college's annual fest that is organized by a college committee. I was tasked to create a platform for this annual event to promote this fest and manage registrations online.",
		screenshot: "/URJA.png",
		stack: ["Next.js", "TypeScript", "Firebase"],
		liveLink: "https://urja-fest.vercel.app",
		githubLink: "https://github.com/Pravartak/Urja_Fest",
	},
	{
		title: "ERP System",
		year: "2026",
		summary:
			"An ERP for a company to help them manage their product stocks and analyze sales over the time. This web app uses Express for authentication and MongoDB for database.",
		screenshot: "/ERP_System.png",
		stack: ["React.js", "JavaScript", "Express.js", "MongoDB"],
		liveLink: "https://erp-management-system-rho.vercel.app",
		githubLink: "https://github.com/Pravartak/erp-management-system",
	},
];

export const contact: Contact = {
	heading: "Let's build something",
	availableServices: "Got a dream that needs deploying? I take on freelance projects. My inbox is open.",
	email: "pravartakambhore@gmail.com",
};
