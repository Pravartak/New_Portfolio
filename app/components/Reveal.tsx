"use client";

import { ReactNode, useEffect, useRef, CSSProperties } from "react";

interface RevealProps {
	children: ReactNode;
	className?: string;
	position?: number;
	animateSelf?: boolean;
}

export default function Reveal({
	children,
	className = "",
	position,
	animateSelf = true,
}: RevealProps) {
	const revealElement = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!revealElement.current) return;
		const observer = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						entry.target.setAttribute("data-seen", "");
						observer.unobserve(entry.target);
					}
				});
			},
			{
				rootMargin: "0px 0px -50px 0px",
				threshold: 0.15,
			},
		);
		observer.observe(revealElement.current);

		return () => {
			observer.disconnect();
		};
	}, []);

	return (
		<div
			ref={revealElement}
			className={`${animateSelf ? 'scroll-reveal' : ''} ${className}`}
			style={{ "--stagger": position } as CSSProperties}>
			{children}
		</div>
	);
}
