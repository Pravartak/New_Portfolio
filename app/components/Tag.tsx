import { CSSProperties } from "react";

interface TagProps {
	tagName: string;
	step?: number;
}

export default function Tag({ tagName, step }: TagProps) {
	return (
		<div
			className={`border border-accent/22 text-xs rounded-full px-3 py-1 w-max font-mono bg-accent-tint text-accent ${step !== undefined ? 'cascade-item' : ''}`}
			style={{"--step": step} as CSSProperties}>
			{tagName}
		</div>
	);
}
