import SectionLabel from "./SectionLabel";
import { contact } from "../data/content";
import Reveal from "./Reveal";

export default function Contact() {
	const subject = encodeURIComponent("Let's build something");
	return (
		<section id="contact" className="flex flex-col">
			<Reveal className="flex flex-col gap-[18px]">
				<SectionLabel number="04." title="Contact" />
				<h3 className="font-heading text-heading text-4xl font-semibold">
					{contact.heading}
					<span className="text-accent">.</span>
				</h3>
				<p className="text-muted">{contact.availableServices}</p>
				<a
					href={`mailto:${contact.email}?subject=${subject}`}
					className="font-mono rounded-full bg-accent text-background w-max p-4 lg:hover:shadow-glow focus-visible:shadow-glow transition-shadow duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]">
					{contact.email}
				</a>
			</Reveal>
		</section>
	);
}
