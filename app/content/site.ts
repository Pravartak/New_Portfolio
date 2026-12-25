// All text and links for the 3D site live here, so content changes never
// touch the 3D code. Phase 5 adds each block's printed content; for now this
// is the deck order with each block's URL hash and dot label.

export interface Section {
	/** URL hash without the '#'; the hero has none. */
	id: string;
	/** Shown above the dots and in their aria-labels. */
	label: string;
}

export const sections: readonly Section[] = [
	{ id: "", label: "Home" },
	{ id: "about", label: "About" },
	{ id: "experience", label: "Experience" },
	{ id: "projects", label: "IdeaMatcher" },
	{ id: "project-2", label: "URJA Annual Fest" },
	{ id: "project-3", label: "ERP System" },
	{ id: "contact", label: "Contact" },
];
