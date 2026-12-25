import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
	variable: "--font-space-grotesk",
	subsets: ["latin"],
});

const inter = Inter({
	variable: "--font-inter",
	subsets: ["latin"],
});

const jetBrainsMono = JetBrains_Mono({
	variable: "--font-jetbrains-mono",
	subsets: ["latin"],
});

const title = "Pravartak Ambhore";
const description =
	"Full-stack developer & founder. Explore my projects, experience and contact details in an interactive 3D portfolio.";

// The preview image itself is app/opengraph-image.tsx. On Vercel, Next.js
// fills in the site's production URL for it, so no metadataBase is needed.
export const metadata: Metadata = {
	title,
	description,
	openGraph: { title, description, siteName: title, type: "website", locale: "en_US" },
	twitter: { card: "summary_large_image", title, description },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html
			lang="en"
			className={`${spaceGrotesk.variable} ${inter.variable} ${jetBrainsMono.variable} h-full antialiased`}>
			<body className="min-h-full flex flex-col">{children}</body>
		</html>
	);
}
