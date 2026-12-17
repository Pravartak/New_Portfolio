"use client";

import { ReactNode, useEffect, useRef } from "react";

interface RevealProps {
	children: ReactNode;
	className?: string;
}

export default function Reveal({ children, className }: RevealProps) {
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
		<div ref={revealElement} className={`scroll-reveal ${className}`}>
			{children}
		</div>
	);
}
