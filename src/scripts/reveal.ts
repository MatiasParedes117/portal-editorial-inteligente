if (!window.__revealInit) {
	window.__revealInit = true;

	const check = () => {
		const viewportHeight = window.innerHeight;
		document.querySelectorAll<HTMLElement>('.reveal:not(.is-visible)').forEach((element) => {
			const rect = element.getBoundingClientRect();
			if (rect.top < viewportHeight - 48 && rect.bottom > 48) {
				element.classList.add('is-visible');
			}
		});
	};

	let ticking = false;
	const onScroll = () => {
		if (ticking) return;
		ticking = true;
		requestAnimationFrame(() => {
			check();
			ticking = false;
		});
	};

	window.addEventListener('scroll', onScroll, { passive: true });
	const run = () => requestAnimationFrame(check);

	run();
	document.addEventListener('astro:page-load', run);
}
