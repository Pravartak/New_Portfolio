/**
 * Live values for the engraved name, read by the scene every frame.
 *
 * A plain mutable object on purpose: changing it doesn't re-render React, and
 * GSAP can tween it directly in the intro (phase 3). Until then, the leva
 * sliders in development write to it.
 *
 * - fill: radius of the liquid in scene units, spreading from the drop's
 *   impact point. 0 is empty engraving; NAME_FILL_FULL covers the whole name.
 * - glow: 0 is dim liquid; NAME_GLOW_FULL is the full radioactive glow.
 */
export const nameState = { fill: 0, glow: 0 };
