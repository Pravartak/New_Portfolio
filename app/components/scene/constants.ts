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
}

export const BLOCK_SIZES: Record<BlockMode, BlockSize> = {
	landscape: { w: 3.6, h: 2.2, d: 0.56, r: 0.28, fitW: 0.8, fitH: 0.64 },
	portrait: { w: 2.3, h: 3.3, d: 0.5, r: 0.26, fitW: 0.74, fitH: 0.6 },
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
