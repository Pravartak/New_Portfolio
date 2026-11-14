export default function Home() {
	return (
		<div className="grid grid-cols-1 lg:grid-cols-[440px_1fr] max-w-[1280px] lg:gap-16 px-[20px] lg:px-[48px] mx-auto w-full border">
			<header className="lg:sticky top-0 min-h-svh lg:h-screen border">
				Header <br /> <br /> The <br /> Hero <br /> Section
				<nav className="border">Nav Links</nav>
			</header>
			<main className="border">
				The <br /> <br /> Main <br /> <br /> Content <br /> <br /> Hello <br />{" "}
				<br /> World <br /> <br /> Need <br /> <br /> More <br /> <br /> Space
			</main>
		</div>
	);
}
