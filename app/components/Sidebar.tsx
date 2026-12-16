import Link from "next/link";
import Hero from "./Hero";

const navItems = [
	{
		number: "01",
		label: "About",
		href: "#about",
	},
	{
		number: "02",
		label: "Experience",
		href: "#experience",
	},
	{
		number: "03",
		label: "Projects",
		href: "#projects",
	},
	{
		number: "04",
		label: "Contact",
		href: "#contact",
	},
];

export default function Sidebar() {
	return (
		<header className="flex flex-col lg:row-span-2 justify-center lg:justify-between lg:sticky top-0 min-h-svh lg:h-screen space-y-2 lg:py-10">
			<div className="flex flex-col space-y-3 lg:gap-10">
				<Hero />
				<nav className="hidden lg:block lg:scroll-reveal">
					<ol className="font-mono text-muted space-y-6">
						{navItems.map((item) => (
							<li key={item.href}>
								<Link
									href={item.href}
									className="group flex items-center gap-4">
									<span className="text-accent">{item.number}</span>
									<span className="block bg-muted group-focus-visible:bg-accent group-hover:bg-accent h-px w-8 group-focus-visible:w-18 group-hover:w-18 transition-[width,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"></span>
									<span className="text-muted group-focus-visible:text-body group-hover:text-body transition-[color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]">
										{item.label}
									</span>
								</Link>
							</li>
						))}
					</ol>
				</nav>
			</div>
			<div className="flex gap-4 justify-center lg:justify-start scroll-reveal">
				<a
					href="https://github.com/Pravartak/"
					target="_blank"
					rel="noopener noreferrer">
					GitHub
				</a>
				<a
					href="https://www.linkedin.com/in/pravartak-ambhore-9bb8a3295"
					target="_blank"
					rel="noopener noreferrer">
					LinkedIn
				</a>
				<a
					href="https://x.com/ZenPravartak"
					target="_blank"
					rel="noopener noreferrer">
					X
				</a>
				<a href="#" target="_blank" rel="noopener noreferrer">
					Résumé
				</a>
			</div>
			<span className="flex lg:hidden justify-center font-mono text-muted text-sm scroll-reveal">
				SCROLL ↓
			</span>
		</header>
	);
}
