import Sidebar from "@/app/components/Sidebar";
import About from "@/app/components/About";

export default function Home() {
	return (
		<div className="grid grid-cols-1 lg:grid-cols-[440px_1fr] max-w-[1280px] lg:gap-16 px-[20px] lg:px-[48px] mx-auto w-full">
			<Sidebar />
			<main className="flex flex-col gap-28 lg:py-10">
				<About />
				<section id="experience">Experience Section</section>
				<section id="projects">Projects Section</section>
				<section id="contact">Contact Section</section>
			</main>
		</div>
	);
}
