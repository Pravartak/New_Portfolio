interface LabelProps {
	number: string;
	title: string;
}

export default function SectionLabel({ number, title }: LabelProps) {
	return (
		<h2 className="flex gap-3 text-xs uppercase tracking-ultra font-mono leading-4">
			<span className="text-accent">{number}</span>
			{title}
		</h2>
	);
}
