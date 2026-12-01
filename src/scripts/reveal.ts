declare global {
	interface Window {
		__revealInit?: boolean;
		__revealCheck?: () => void;
	}
}

if (!window.__revealInit) {
	window.__revealInit = true;

	const check = () => {
		const viewportHeight = window.innerHeight;
		document.querySelectorAll<HTMLElement>('.reveal:not(.is-visible)').forEach((element) => {
			const rect = element.getBoundingClientRect();
			// Reveal when the card has entered (or is about to enter) the viewport.
			// Elements already scrolled past stay revealed.
			if (rect.top < viewportHeight + 120) {
				element.classList.add('is-visible');
			}
		});
	};

	window.__revealCheck = check;

	let ticking = false;
	const onScroll = () => {
		if (ticking) return;
		ticking = true;
		requestAnimationFrame(() => {
			check();
			ticking = false;
		});
	};

	let scrollTimer: number | undefined;
	const onScrollEnd = () => {
		if (scrollTimer) window.clearTimeout(scrollTimer);
		scrollTimer = window.setTimeout(check, 120);
	};

	window.addEventListener('scroll', onScroll, { passive: true });
	window.addEventListener('scroll', onScrollEnd, { passive: true });
	const run = () => requestAnimationFrame(check);

	run();
	document.addEventListener('astro:page-load', run);
}

export {};
