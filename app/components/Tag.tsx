interface TagProps {
	tagName: string;
}

export default function Tag({ tagName }: TagProps) {
	return (
		<div
			className="border border-accent/22 text-xs rounded-full px-3 py-1 w-max font-mono bg-accent-tint text-accent">
			{tagName}
		</div>
	);
}
