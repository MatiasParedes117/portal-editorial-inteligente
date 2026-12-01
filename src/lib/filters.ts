import type { Article, ArticleStatus } from './types';

export interface CatalogFilters {
	q: string;
	author: string;
	category: string;
	tags: string[];
	status: ArticleStatus | 'all';
}

export const emptyFilters: CatalogFilters = {
	q: '',
	author: '',
	category: '',
	tags: [],
	status: 'all',
};

/** Acepta "Canción" y "cancion" como equivalentes. */
export const normalizeText = (value: string) =>
	value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.trim();

export function parseFilters(searchParams: URLSearchParams): CatalogFilters {
	const status = searchParams.get('estado');
	return {
		q: searchParams.get('q')?.trim() ?? '',
		author: searchParams.get('autor') ?? '',
		category: searchParams.get('categoria') ?? '',
		tags: searchParams.getAll('etiqueta').filter(Boolean),
		status: status === 'draft' || status === 'archived' || status === 'published' ? status : 'all',
	};
}

export function matchesFilters(article: Article, filters: CatalogFilters): boolean {
	if (filters.status !== 'all' && article.status !== filters.status) return false;
	if (filters.author && article.authorId !== filters.author) return false;
	if (filters.category && article.categoryId !== filters.category) return false;
	if (filters.tags.length > 0 && !filters.tags.every((tagId) => article.tagIds.includes(tagId))) {
		return false;
	}

	const query = normalizeText(filters.q);
	if (!query) return true;

	const haystack = normalizeText(`${article.title} ${article.description}`);
	return query.split(/\s+/).every((word) => haystack.includes(word));
}

export function filterArticles(list: Article[], filters: CatalogFilters): Article[] {
	return list.filter((article) => matchesFilters(article, filters));
}

export const countActiveFilters = (filters: CatalogFilters) =>
	Number(filters.q !== '') +
	Number(filters.author !== '') +
	Number(filters.category !== '') +
	filters.tags.length +
	Number(filters.status !== 'all');
