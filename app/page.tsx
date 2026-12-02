import Sidebar from "./components/Sidebar";
import About from "./components/About";
import Experience from "./components/Experience";
import Projects from "./components/Projects";

export default function Home() {
	return (
		<div className="grid grid-cols-1 lg:grid-cols-[440px_minmax(0,1fr)] max-w-[1280px] lg:gap-16 px-[20px] lg:px-[48px] mx-auto w-full">
			<Sidebar />
			<main className="flex flex-col gap-28 lg:py-10">
				<About />
				<Experience />
				<Projects />
				<section id="contact">Contact Section</section>
			</main>
		</div>
	);
}
