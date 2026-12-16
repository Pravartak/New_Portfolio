"use client";

import { useLayoutEffect, useRef } from "react";

const INTRO_SCALE = 1.35;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const RISE_AT = 80;
const GLIDE_AT = 1500;
const REVEAL_AT = 2350;

export default function Hero() {
	const elemRef = useRef<HTMLDivElement>(null);

	useLayoutEffect(() => {
		const elem = elemRef.current;
		const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
		const scale = isDesktop ? INTRO_SCALE : 1;

		if (elem) {
			const domRect = elem.getBoundingClientRect();
			const vw = document.documentElement.clientWidth;
			const vh = document.documentElement.clientHeight;

			const dx = vw / 2 - (domRect.left + domRect.width / 2);
			const dy = vh / 2 - (domRect.top + domRect.height / 2);

			const hiddenY = (vh / 2) + (scale * domRect.height) / 2;

			elem.style.translate = `${dx}px ${dy + hiddenY}px`;
			elem.style.scale = scale.toString();

			const phase2 = setTimeout(() => {
				elem.style.transitionDuration = "1.1s";
				elem.style.transitionTimingFunction = EASE;
				elem.style.translate = isDesktop ? `${dx}px ${dy}px` : "0px 0px";
				elem.style.opacity = "1";
				elem.style.transitionProperty = "translate, opacity";
			}, RISE_AT);

			const phase3 = isDesktop ? setTimeout(() => {
				elem.style.transitionDuration = "0.85s";
				elem.style.transitionTimingFunction = EASE;
				elem.style.translate = "0px 0px";
				elem.style.scale = "1";
				elem.style.transitionProperty = "translate, scale"
			}, GLIDE_AT) : undefined;

			const phase4 = setTimeout(() => {
				document.documentElement.dataset.intro = "done";
			}, REVEAL_AT);

			return () => {
				elem.style.translate = "";
				elem.style.scale = "";
				elem.style.transition = "";
				elem.style.opacity= "";

				clearTimeout(phase2);
				clearTimeout(phase3);
				clearTimeout(phase4);

				delete document.documentElement.dataset.intro;
			};
		}
	}, []);

	return (
		<div
			className="flex flex-col text-center lg:text-start gap-[14px] w-max self-center lg:self-start opacity-0"
			ref={elemRef}>
			<div className="border border-accent/28 rounded-full px-3 py-1 w-max font-mono bg-accent-tint text-accent lg:self-start self-center">
				● Available for work
			</div>
			<h1 className="font-heading text-heading text-[44px] lg:text-[52px] leading-[1.02] w-min self-center lg:self-start">
				Pravartak Ambhore<span className="text-accent">.</span>
			</h1>
			<p className="text-[22px] font-heading text-heading">
				Full-stack developer <span className="text-accent">&</span> founder
			</p>
			<p className="text-[16px] leading-[1.65]">Deploying dreams IRL</p>
		</div>
	);
}
