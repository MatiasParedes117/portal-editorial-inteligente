import { articleBySlug, publishedArticles, resolveArticle } from './articles';
import type { ArticleStatus, ResolvedArticle } from './types';

export const STATUS_META: Record<ArticleStatus, { label: string; description: string }> = {
	published: { label: 'Publicado', description: 'Visible en el catálogo público.' },
	draft: { label: 'Borrador', description: 'En edición, no visible públicamente.' },
	archived: { label: 'Archivado', description: 'Retirado del catálogo, se conserva como registro.' },
};

export const statusLabel = (status: ArticleStatus) => STATUS_META[status].label;

export function getArticle(slug: string): ResolvedArticle | undefined {
	const article = articleBySlug.get(slug);
	return article ? resolveArticle(article) : undefined;
}

/** Relacionados publicados; si faltan, completa con artículos de la misma colección. */
export function getRelatedArticles(article: ResolvedArticle, limit = 3) {
	const ids = new Set(article.related.map((related) => related.id));
	const fallback = article.collection
		? publishedArticles.filter(
				(candidate) =>
					candidate.collectionId === article.collectionId &&
					candidate.id !== article.id &&
					!ids.has(candidate.id),
			)
		: [];

	return [...article.related, ...fallback].slice(0, limit).map(resolveArticle);
}
