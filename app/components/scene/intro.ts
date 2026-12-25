import gsap from "gsap";
import { INTRO_CAMERA_PULLBACK, NAME_FILL_FULL } from "./constants";
import { resetDeck } from "./deckControl";
import { intro, useIntroStore } from "./introState";

/**
 * The intro as GSAP timelines tweening the `intro` object. Timings follow the
 * plan's "Intro" table and the mockup. Every tween is a fromTo, so restarting
 * or seeking always lands on the same values.
 */

/** Seconds the splash particles and ripples run after impact. */
export const SPLASH_SECONDS = 1.7;

const SEEN_KEY = "pa-intro-seen";

type Kind = "full" | "short";

let timeline: gsap.core.Timeline | null = null;
let timelineKind: Kind | null = null;

/** The 4.7-second first visit. */
function fullTimeline(tl: gsap.core.Timeline) {
	tl.fromTo(intro, { rise: 0 }, { rise: 1, duration: 0.9, ease: "power2.out" }, 0)
		.fromTo(intro, { camMul: INTRO_CAMERA_PULLBACK }, { camMul: 1, duration: 4.4, ease: "power2.out" }, 0)
		// Linear: Drop.tsx turns this into a gravity fall.
		.fromTo(intro, { drop: 0 }, { drop: 1, duration: 0.6, ease: "none" }, 0.8)
		.fromTo(intro, { splash: 0 }, { splash: SPLASH_SECONDS, duration: SPLASH_SECONDS, ease: "none" }, 1.4)
		.fromTo(intro, { fill: 0 }, { fill: NAME_FILL_FULL, duration: 1.1, ease: "power2.out" }, 1.5)
		.fromTo(intro, { ignite: 0 }, { ignite: 1, duration: 0.55, ease: "none" }, 2.3)
		.fromTo(intro, { flood: 0 }, { flood: 1, duration: 1.1, ease: "power2.inOut" }, 2.7)
		.fromTo(intro, { stand: 0 }, { stand: 1, duration: 1.0, ease: "power2.inOut" }, 2.85)
		.fromTo(intro, { ui: 0 }, { ui: 1, duration: 0.8, ease: "none" }, 3.4)
		.fromTo(intro, { deckIn: 0 }, { deckIn: 1, duration: 1.1, ease: "power2.out" }, 3.5)
		.set({}, {}, 4.7);
}

/** The 1.5-second repeat visit: no drop, the name ignites straight away. */
function shortTimeline(tl: gsap.core.Timeline) {
	tl.set(intro, { drop: 1, splash: SPLASH_SECONDS }, 0)
		.fromTo(intro, { rise: 0 }, { rise: 1, duration: 0.6, ease: "power2.out" }, 0)
		.fromTo(intro, { camMul: INTRO_CAMERA_PULLBACK }, { camMul: 1, duration: 1.4, ease: "power2.out" }, 0)
		.fromTo(intro, { fill: 0 }, { fill: NAME_FILL_FULL, duration: 0.6, ease: "power2.out" }, 0.05)
		.fromTo(intro, { ignite: 0 }, { ignite: 1, duration: 0.35, ease: "none" }, 0.15)
		.fromTo(intro, { flood: 0 }, { flood: 1, duration: 0.8, ease: "power2.inOut" }, 0.3)
		.fromTo(intro, { stand: 0 }, { stand: 1, duration: 0.8, ease: "power2.inOut" }, 0.3)
		.fromTo(intro, { ui: 0 }, { ui: 1, duration: 0.6, ease: "none" }, 0.8)
		.fromTo(intro, { deckIn: 0 }, { deckIn: 1, duration: 0.9, ease: "power2.out" }, 0.6)
		.set({}, {}, 1.5);
}

function build(kind: Kind) {
	timeline?.kill();
	const tl = gsap.timeline({ paused: true, onComplete: finish });
	if (kind === "full") fullTimeline(tl);
	else shortTimeline(tl);
	timeline = tl;
	timelineKind = kind;
	return tl;
}

function finish() {
	if (useIntroStore.getState().status === "done") return;
	useIntroStore.setState({ status: "done" });
	try {
		localStorage.setItem(SEEN_KEY, "1");
	} catch {
		// Storage can be blocked; the visitor just sees the full intro again.
	}
}

function hasSeenIntro() {
	try {
		return localStorage.getItem(SEEN_KEY) === "1";
	} catch {
		return false;
	}
}

export function prefersReducedMotion() {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Straight to the final state with no intro: under reduced motion, or when
 * the URL opens a block other than the hero.
 */
export function showFinalState(reducedMotion: boolean) {
	useIntroStore.setState({ reducedMotion });
	build("full").progress(1);
	finish();
}

/** Starts the intro once, after the name is ready: short if seen before. */
export function beginIntro() {
	if (useIntroStore.getState().status !== "waiting") return;
	useIntroStore.setState({ status: "playing" });
	build(hasSeenIntro() ? "short" : "full").play();
}

/** Jumps to the final state. Ignored while a dev scrub has the timeline paused. */
export function skipIntro() {
	if (useIntroStore.getState().status !== "playing") return;
	if (!timeline || timeline.paused()) return;
	timeline.progress(1);
	finish();
}

/** Back to the hero and plays the full intro again from the start. */
export function replayIntro() {
	resetDeck(true);
	useIntroStore.setState({ status: "playing" });
	build("full").play(0);
}

/** Development scrubbing: pauses the full intro at `seconds`. */
export function seekIntro(seconds: number) {
	resetDeck(false);
	const tl = timeline && timelineKind === "full" ? timeline : build("full");
	tl.pause();
	tl.time(seconds, true);
	useIntroStore.setState({ status: seconds >= tl.duration() ? "done" : "playing" });
}

/** Stops the timeline and starts over from waiting (unmount and hot reload). */
export function resetIntro() {
	timeline?.kill();
	timeline = null;
	timelineKind = null;
	useIntroStore.setState({ status: "waiting", reducedMotion: false });
}
