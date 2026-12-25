// Scene values from docs/3d-portfolio-plan.md ("Look and materials").

export type BlockMode = "landscape" | "portrait";

export interface BlockSize {
	/** Width, height and depth in scene units. */
	w: number;
	h: number;
	d: number;
	/** Corner radius of the rounded-rectangle outline. */
	r: number;
	/** Largest share of the viewport the block may fill. */
	fitW: number;
	fitH: number;
	/** Name plane: vertical centre on the face, and width as a share of w. */
	nameY: number;
	nameW: number;
	/** Where the drop lands on the face; the liquid spreads out from here. */
	impact: readonly [number, number];
}

export const BLOCK_SIZES: Record<BlockMode, BlockSize> = {
	landscape: {
		w: 3.6, h: 2.2, d: 0.56, r: 0.28, fitW: 0.8, fitH: 0.64,
		nameY: 0.08, nameW: 0.84, impact: [0.42, 0.1],
	},
	portrait: {
		w: 2.3, h: 3.8, d: 0.5, r: 0.26, fitW: 0.74, fitH: 0.6,
		nameY: 0.27, nameW: 0.82, impact: [0.28, 0.3],
	},
};

/** Viewports narrower than this aspect ratio get the tall phone block. */
export const PORTRAIT_BELOW_ASPECT = 0.85;

/** Small fillet where the flat faces meet the sides. */
export const EDGE_FILLET = 0.035;

/** Rest pose of every block: tilted slightly so the right side shows. */
export const REST_ROTATION_X = -0.06;
export const REST_ROTATION_Y = -0.14;

export const CAMERA_FOV = 32;
export const CAMERA_Y = 0.12;
export const CAMERA_LOOK_Y = -0.06;

export const BACKGROUND = "#040506";
export const LIME = "#B8F25C";

export const BLOCK_MATERIAL = {
	color: "#0D1014",
	metalness: 0.3,
	roughness: 0.26,
	clearcoat: 1,
	clearcoatRoughness: 0.18,
} as const;

/** Environment reflection strength before and after the intro's light flood. */
export const ENV_INTENSITY_START = 0.12;
export const ENV_INTENSITY_LIT = 0.85;

/** PMREM blur, so the shine is broad and soft with no sharp flares. */
export const ENV_BLUR = 0.12;

/** RoomEnvironment ceiling light, dimmed to the mockup's look (see StudioEnvironment). */
export const ROOM_MAIN_LIGHT = 5;

export const RIM_LIGHT = { position: [-2, 4, -4], intensity: 0.9 } as const;
export const KEY_LIGHT = { position: [3, 3, 6], intensityLit: 0.7 } as const;

export const BLOOM = {
	threshold: 1.05,
	radius: 0.85,
	strengthStart: 0.2,
	strengthLit: 0.75,
} as const;

/** The engraved name: one line on wide screens, two on phones. */
export const NAME_LINES: Record<BlockMode, readonly string[]> = {
	landscape: ["Pravartak Ambhore"],
	portrait: ["Pravartak", "Ambhore"],
};

/** Liquid fill radius (scene units from the impact point) when it covers the name. */
export const NAME_FILL_FULL = 2.6;
/** Name glow at full strength, before the gentle pulse. */
export const NAME_GLOW_FULL = 1.6;
/** Lime point light in front of the name: its intensity is glow × this. */
export const GLOW_LIGHT = { perGlow: 3, distance: 7, decay: 2 } as const;

// Intro (plan "Intro"; where the plan and mockup differ, these are the mockup's).

/** While it rises, the block is tilted back so its face points up. */
export const INTRO_ROTATION_X = -0.62;
/** The block rises from this far below the centre. */
export const INTRO_RISE_FROM_Y = -4.6;
/** The camera starts this much farther away and eases in. */
export const INTRO_CAMERA_PULLBACK = 1.14;

/** The glassy drop: falls from `height` above the impact point, stretching as it goes. */
export const DROP = { radius: 0.17, height: 5.5, lift: 0.12, stretch: 0.7, squeeze: 0.15 } as const;
export const DROP_MATERIAL = {
	color: LIME,
	transmission: 1,
	thickness: 0.35,
	roughness: 0.03,
	ior: 1.33,
	metalness: 0,
	attenuationColor: LIME,
	attenuationDistance: 0.6,
	emissive: LIME,
	emissiveIntensity: 0.45,
	clearcoat: 1,
	envMapIntensity: 1.6,
} as const;

/** Splash particles at impact; phones get fewer. `size` is in scene units. */
export const SPLASH = { countDesktop: 250, countPhone: 120, size: 0.045 } as const;
/** Screens narrower than this (CSS px) count as phones for particle counts. */
export const PHONE_MAX_WIDTH = 700;

/** Canvas pixel-ratio cap: full device ratio up to 2 for sharp text, 1.5 once
 *  PerformanceMonitor reports a sustained low frame rate. */
export const DPR = { max: 2, lowFps: 1.5 } as const;

/** Two ripple rings on the face, `gap` seconds apart. */
export const RIPPLE = { gap: 0.18, scaleFrom: 0.05, scaleBy: 1.5, opacity: [0.7, 0.4] } as const;

/** After the intro the glow breathes ±7% and the block follows the mouse. */
export const GLOW_PULSE = { amount: 0.07, speed: 1.7 } as const;
export const PARALLAX = { x: 0.04, y: 0.06, damping: 3.1 } as const;

/** Grid floor sits this far below the block's bottom edge. */
export const FLOOR_BELOW = 0.95;
/** Drifting dust particles; phones get fewer. */
export const DUST = { countDesktop: 520, countPhone: 260 } as const;

// Deck (plan "Deck navigation", changed 2026-12-25: the blocks stand on a
// ring that turns sideways, with the knob on top, instead of flipping upward).

export const DECK = {
	/** One-block turn, ease-in-out cubic; each extra block (side dots) adds `extraPerBlock`. */
	moveSeconds: 1.4,
	extraPerBlock: 0.3,
	/** Input stays locked this long after a move ends. */
	lockSeconds: 0.3,
	/** Reduced motion: a fade out and back in instead of the turn. */
	reducedSeconds: 0.35,
	/** Mid-turn the camera eases back by this share of its distance... */
	cameraPull: 0.08,
	/** ...and leads toward where the deck is heading by this many units. */
	cameraSway: 0.35,
} as const;

/**
 * The ring the blocks stand on, in multiples of the block width: neighbours
 * curve away at the screen edges. Block k sits `step` radians from block k−1.
 */
export const RING = {
	radiusPerWidth: 2.3,
	/** Arc length from one block's centre to the next. */
	spacingPerWidth: 1.22,
	/** Each step away from the front block darkens it by this much. */
	dimPerStep: 0.35,
	/** Blocks more than this many steps away are hidden. */
	hideAfter: 2.6,
	/** Before the intro's slide-in, the other blocks sit this many steps farther along. */
	slideInSteps: 1.5,
	/** The dust drifts sideways this share of the blocks' travel (parallax). */
	dustParallax: 0.45,
} as const;

/** Gesture thresholds in CSS pixels; `wheelIdleMs` of quiet ends a wheel gesture. */
export const DECK_INPUT = { wheelPx: 40, wheelIdleMs: 180, swipePx: 40, knobDragPx: 70 } as const;

/** The dial above the front block, stem pointing down. Spins are in radians. */
export const KNOB = {
	/** Gap between the block's top edge and the dial. */
	gap: 0.24,
	radius: { landscape: 0.24, portrait: 0.19 },
	length: 0.14,
	perBlock: 2.4,
	perWheelPx: 0.0015,
	perDragPx: 0.012,
	/** Extra turn it unwinds while sliding in with the deck. */
	introSpin: 4,
} as const;
