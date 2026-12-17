import SectionLabel from "./SectionLabel";
import { about } from "../data/content";
import Reveal from "./Reveal";

export default function About() {
	return (
		<section id="about" className="flex flex-col">
			<Reveal className="flex flex-col gap-[18px]">
				<SectionLabel number="01." title="About" />
				{about.map((para) => (
					<p key={para} className="text-base leading-[1.65]">
						{para}
					</p>
				))}
			</Reveal>
		</section>
	);
}
