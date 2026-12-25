import { getGPUTier } from "detect-gpu";

export type RenderMode = "3d" | "flat";

/** detect-gpu's benchmark files, copied from node_modules/detect-gpu/dist/benchmarks
 *  so the check doesn't depend on unpkg. Copy them again after upgrading detect-gpu. */
const BENCHMARKS_URL = "/gpu-benchmarks";
/** detect-gpu tiers: 0 = blocklisted or under 15 fps, 1 = 15+, 2 = 30+, 3 = 60+. */
const MIN_TIER_3D = 2;
/** A slow benchmark download shouldn't hold the page back. */
const DETECT_TIMEOUT_MS = 2500;

/** `?mode=3d` or `?mode=flat` skips detection, for testing either version. */
function forcedMode(): RenderMode | null {
	const mode = new URLSearchParams(window.location.search).get("mode");
	return mode === "3d" || mode === "flat" ? mode : null;
}

function timeout(ms: number) {
	return new Promise<null>((resolve) => setTimeout(() => resolve(null), ms));
}

/**
 * Picks the 3D site or the 2D fallback (FlatSite). The scene needs WebGL 2
 * (three.js dropped WebGL 1), and detect-gpu's benchmark tier says whether
 * the GPU can run it smoothly. A GPU the benchmarks don't know (type
 * FALLBACK) gets the 3D site; the canvas lowers its resolution if it struggles.
 */
export async function pickRenderMode(): Promise<RenderMode> {
	const forced = forcedMode();
	if (forced) return forced;

	const gl = document.createElement("canvas").getContext("webgl2");
	if (!gl) return "flat";

	try {
		const result = await Promise.race([
			getGPUTier({ glContext: gl, benchmarksURL: BENCHMARKS_URL }).catch(() => null),
			timeout(DETECT_TIMEOUT_MS),
		]);
		if (!result || result.type === "FALLBACK") return "3d";
		return result.tier >= MIN_TIER_3D ? "3d" : "flat";
	} catch {
		return "3d";
	} finally {
		// Browsers cap live WebGL contexts, so free this one for the scene.
		gl.getExtension("WEBGL_lose_context")?.loseContext();
	}
}
