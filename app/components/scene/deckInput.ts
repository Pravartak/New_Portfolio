"use client";

import { useEffect } from "react";
import { sections } from "@/app/content/site";
import { DECK_INPUT, KNOB } from "./constants";
import { goTo, isDeckBusy, sectionFromHash, step } from "./deckControl";
import { requestGoTo } from "./deckRequest";
import { deck } from "./deckState";
import { skipIntro } from "./intro";
import { useIntroStore } from "./introState";

/**
 * Wheel, touch, keys and hash changes. While the intro plays, any of them
 * (except Tab, and except presses on the skip button) skips it instead, so
 * a single gesture never both skips and moves the deck.
 */

let knobGesture = false;
/** When the last skip happened; the touch events of that same press are ignored. */
let skippedAt = -Infinity;

/** Called by the knob on pointerdown, so the touch that drags it isn't also a swipe. */
export function markKnobGesture() {
	knobGesture = true;
}

/**
 * Returns true when the deck may use this event. While the intro plays it
 * skips the intro and returns false; before the intro starts it ignores input.
 */
function deckMayUse(event: Event) {
	const { status } = useIntroStore.getState();
	if (status === "done") return true;
	const onControl =
		event.target instanceof Element && event.target.closest("[data-intro-control]");
	if (status === "playing" && !onControl) {
		skipIntro();
		skippedAt = performance.now();
	}
	return false;
}

/**
 * Wheel delta in pixels, whatever unit the browser reports it in. Scrolling
 * down or swiping a trackpad left (content moving right) both count as forward.
 */
function wheelPixels(event: WheelEvent) {
	const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
	if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) return delta * 16;
	if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) return delta * window.innerHeight;
	return delta;
}

const isInteractive = (target: EventTarget | null) =>
	target instanceof Element &&
	target.closest("a, button, input, textarea, select, [contenteditable]") !== null;

export function useDeckInput() {
	useEffect(() => {
		// Wheel: one gesture moves one block. A gesture ends after
		// DECK_INPUT.wheelIdleMs without wheel events, so trackpad momentum
		// still coming in after a move can't start another.
		let wheelTotal = 0;
		let lastWheel = 0;
		let gestureUsed = false;
		const onWheel = (event: WheelEvent) => {
			event.preventDefault();
			if (!deckMayUse(event)) return;
			const now = performance.now();
			if (now - lastWheel > DECK_INPUT.wheelIdleMs) {
				wheelTotal = 0;
				gestureUsed = false;
			}
			lastWheel = now;
			const delta = wheelPixels(event);
			deck.spin += delta * KNOB.perWheelPx;
			if (gestureUsed || isDeckBusy()) {
				gestureUsed = true;
				return;
			}
			wheelTotal += delta;
			if (Math.abs(wheelTotal) > DECK_INPUT.wheelPx) {
				step(wheelTotal > 0 ? 1 : -1);
				gestureUsed = true;
			}
		};

		// Touch: a swipe left or up goes forward, right or down goes back,
		// whichever direction the swipe mostly went. The touch that skipped
		// the intro, or that dragged the knob, doesn't count.
		let touchStart: { x: number; y: number } | null = null;
		const onPointerDownCapture = () => {
			knobGesture = false;
		};
		const onTouchStart = (event: TouchEvent) => {
			// On touch screens pointerdown comes first and may already have skipped.
			const sameSkipPress = performance.now() - skippedAt < 500;
			const touch = event.touches[0];
			touchStart =
				deckMayUse(event) && !sameSkipPress ? { x: touch.clientX, y: touch.clientY } : null;
		};
		const onTouchEnd = (event: TouchEvent) => {
			const start = touchStart;
			touchStart = null;
			if (start === null || knobGesture) return;
			const touch = event.changedTouches[0];
			const dx = touch.clientX - start.x;
			const dy = touch.clientY - start.y;
			const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
			if (Math.abs(delta) > DECK_INPUT.swipePx) step(delta < 0 ? 1 : -1);
		};
		// Pointer and mouse presses only skip; the knob and dots handle their own.
		const onPointerDown = (event: PointerEvent) => {
			deckMayUse(event);
		};

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Tab" || !deckMayUse(event)) return;
			if (event.ctrlKey || event.metaKey || event.altKey) return;
			switch (event.key) {
				case " ":
					// Space on a focused button or link presses it.
					if (isInteractive(event.target)) return;
					event.preventDefault();
					step(1);
					break;
				case "ArrowRight":
				case "ArrowDown":
				case "PageDown":
					event.preventDefault();
					step(1);
					break;
				case "ArrowLeft":
				case "ArrowUp":
				case "PageUp":
					event.preventDefault();
					step(-1);
					break;
				case "Home":
					event.preventDefault();
					goTo(0);
					break;
				case "End":
					event.preventDefault();
					goTo(sections.length - 1);
					break;
			}
		};

		// A hash link, an edited URL or back/forward between hash entries.
		const onHashChange = () => {
			const index = sectionFromHash();
			// requestGoTo also covers a hash change while the intro is still playing.
			if (index >= 0) requestGoTo(index);
		};

		window.addEventListener("wheel", onWheel, { passive: false });
		window.addEventListener("pointerdown", onPointerDownCapture, { capture: true });
		window.addEventListener("pointerdown", onPointerDown);
		window.addEventListener("touchstart", onTouchStart, { passive: true });
		window.addEventListener("touchend", onTouchEnd);
		window.addEventListener("keydown", onKeyDown);
		window.addEventListener("hashchange", onHashChange);
		return () => {
			window.removeEventListener("wheel", onWheel);
			window.removeEventListener("pointerdown", onPointerDownCapture, { capture: true });
			window.removeEventListener("pointerdown", onPointerDown);
			window.removeEventListener("touchstart", onTouchStart);
			window.removeEventListener("touchend", onTouchEnd);
			window.removeEventListener("keydown", onKeyDown);
			window.removeEventListener("hashchange", onHashChange);
		};
	}, []);
}
