import { create } from "zustand";

/** Id of a link on a block face: block index, then the link's number on that face. */
export const linkId = (index: number, n: number) => `${index}:${n}`;

interface FaceStore {
	/**
	 * The face link whose hidden HTML twin has keyboard focus, or null. Its
	 * 3D copy shows a lime focus ring.
	 */
	focused: string | null;
}

export const useFaceStore = create<FaceStore>(() => ({ focused: null }));
