import { useThree } from "@react-three/fiber";
import { BlockMode, PORTRAIT_BELOW_ASPECT } from "./constants";

/** Landscape block on wide screens, tall block on phones. */
export function useBlockMode(): BlockMode {
	return useThree((state) =>
		state.size.width / state.size.height < PORTRAIT_BELOW_ASPECT
			? "portrait"
			: "landscape",
	);
}
