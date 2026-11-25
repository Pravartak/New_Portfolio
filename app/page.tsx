import Sidebar from "@/app/components/Sidebar";
import "@/app/data/content";

export default function Home() {
	return (
		<div className="grid grid-cols-1 lg:grid-cols-[440px_1fr] max-w-[1280px] lg:gap-16 px-[20px] lg:px-[48px] mx-auto w-full border lg:py-10">
			<Sidebar />
			<main className="border">
				<section id="about">About Section</section>
				<section id="experience">Experience Section</section>
				<section id="projects">Projects Section</section>
				<section id="contact">Contact Section</section>
			</main>
		</div>
	);
}
