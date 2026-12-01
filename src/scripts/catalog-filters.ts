const normalize = (value: string) =>
	value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase();

const syncFormFromUrl = (form: HTMLFormElement) => {
	form.reset();
	const params = new URLSearchParams(location.search);
	const qInput = form.elements.namedItem('q');
	if (qInput instanceof HTMLInputElement && params.has('q')) qInput.value = params.get('q') ?? '';

	for (const [param, name] of [
		['autor', 'autor'],
		['categoria', 'categoria'],
		['estado', 'estado'],
	] as const) {
		const control = form.elements.namedItem(name);
		if (!(control instanceof HTMLSelectElement)) continue;
		const value = params.get(param);
		if (value && Array.from(control.options).some((option) => option.value === value)) {
			control.value = value;
		}
	}

	for (const tag of params.getAll('etiqueta')) {
		const checkbox = form.querySelector<HTMLInputElement>(
			`input[name="etiqueta"][value="${CSS.escape(tag)}"]`,
		);
		if (checkbox) checkbox.checked = true;
	}
};

const init = () => {
	const form = document.querySelector<HTMLFormElement>('[data-filter-form]');
	if (!form) {
		return;
	}
	if (form.dataset.filtersReady === 'true') return;
	form.dataset.filtersReady = 'true';

	const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-article-card]'));
	const counter = document.querySelector<HTMLElement>('[data-results-counter]');
	const empty = document.querySelector<HTMLElement>('[data-empty-state]');
	const noun = counter?.dataset.noun ?? 'artículos';

	const readState = () => {
		const data = new FormData(form);
		return {
			q: normalize(String(data.get('q') ?? '')).trim(),
			author: String(data.get('autor') ?? ''),
			category: String(data.get('categoria') ?? ''),
			tags: data.getAll('etiqueta').map(String),
			status: String(data.get('estado') ?? 'all'),
		};
	};

	const buildQuery = () => {
		const params = new URLSearchParams();
		const data = new FormData(form);
		const q = String(data.get('q') ?? '').trim();
		if (q) params.set('q', q);
		for (const key of ['autor', 'categoria', 'estado']) {
			const value = String(data.get(key) ?? '');
			if (value) params.set(key, value);
		}
		data.getAll('etiqueta').forEach((tag) => params.append('etiqueta', String(tag)));
		return params.toString();
	};

	const apply = (historyMode: 'none' | 'replace' = 'none') => {
		const state = readState();
		let visible = 0;

		for (const card of cards) {
			const haystack = normalize(`${card.dataset.title ?? ''} ${card.dataset.description ?? ''}`);
			const cardTags = (card.dataset.tags ?? '').split(',');

			const matches =
				(!state.q || state.q.split(/\s+/).every((word) => haystack.includes(word))) &&
				(!state.author || card.dataset.author === state.author) &&
				(!state.category || card.dataset.category === state.category) &&
				(state.status === 'all' || card.dataset.status === state.status) &&
				state.tags.every((tag) => cardTags.includes(tag));

			card.hidden = !matches;
			if (matches) visible++;
		}

		if (counter) counter.textContent = `${visible} de ${cards.length} ${noun}`;
		if (empty) empty.hidden = visible !== 0;

		if (historyMode === 'none') {
			window.__revealCheck?.();
			return;
		}

		const query = buildQuery();
		const next = query ? `${location.pathname}?${query}` : location.pathname;
		if (next === `${location.pathname}${location.search}`) {
			window.__revealCheck?.();
			return;
		}
		history.replaceState(null, '', next);
		window.__revealCheck?.();
	};

	const restore = () => {
		syncFormFromUrl(form);
		apply();
	};

	form.addEventListener('input', () => {
		apply('replace');
	});

	form.addEventListener('submit', (event) => {
		event.preventDefault();
		apply();
	});

	document.querySelectorAll<HTMLElement>('[data-reset-filters]').forEach((button) => {
		button.addEventListener('click', () => {
			form.reset();
			apply('replace');
		});
	});

	restore();
};

document.addEventListener('astro:page-load', init);
init();
