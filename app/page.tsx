import Sidebar from "./components/Sidebar";
import About from "./components/About";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import Contact from "./components/Contact";
import Reveal from "./components/Reveal";

export default function Home() {
	return (
		<div className="grid grid-cols-1 lg:grid-cols-[440px_minmax(0,1fr)] max-w-[1280px] lg:gap-16 px-[20px] lg:px-[48px] mx-auto w-full">
			<Sidebar />
			<main className="flex flex-col gap-28 lg:py-10">
				<About />
				<Experience />
				<Projects />
				<Contact />
			</main>
			<Reveal className="lg:col-start-2">
				<footer className="text-muted text-[13px] py-12 lg:pb-24">
					Designed & built by Pravartak. Built with Next.js and Tailwind,
					deployed on Vercel.
				</footer>
			</Reveal>
		</div>
	);
}
