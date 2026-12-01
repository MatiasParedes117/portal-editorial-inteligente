import articlesData from '../data/articles.json';
import authorsData from '../data/authors.json';
import categoriesData from '../data/categories.json';
import collectionsData from '../data/collections.json';
import tagsData from '../data/tags.json';
import type {
	Article,
	ArticleStatus,
	Author,
	Category,
	Collection,
	ResolvedArticle,
	Tag,
} from './types';

export const articles = articlesData as Article[];
export const authors = authorsData as Author[];
export const categories = categoriesData as Category[];
export const tags = tagsData as Tag[];
export const collections = collectionsData as Collection[];

const bySlug = <T extends { slug: string }>(rows: T[]) =>
	new Map(rows.map((row) => [row.slug, row]));

export const articleBySlug = bySlug(articles);
export const authorBySlug = bySlug(authors);
export const categoryBySlug = bySlug(categories);
export const tagBySlug = bySlug(tags);
export const collectionBySlug = bySlug(collections);

const articleById = new Map(articles.map((article) => [article.id, article]));
const authorById = new Map(authors.map((author) => [author.id, author]));
const categoryById = new Map(categories.map((category) => [category.id, category]));
const tagById = new Map(tags.map((tag) => [tag.id, tag]));
const collectionById = new Map(collections.map((collection) => [collection.id, collection]));

const VALID_STATUSES: ArticleStatus[] = ['published', 'draft', 'archived'];

/**
 * Falla la compilación si algún FK, slug o fecha es inconsistente:
 * el catálogo es la única fuente de verdad y no debe llegar roto a producción.
 */
function validateCatalog(): void {
	const errors: string[] = [];
	const seen = { article: new Set<string>(), author: new Set<string>(), category: new Set<string>(), tag: new Set<string>(), collection: new Set<string>() };

	const checkUnique = (kind: keyof typeof seen, value: string) => {
		if (seen[kind].has(value)) errors.push(`Slug duplicado en ${kind}: "${value}"`);
		seen[kind].add(value);
	};

	authors.forEach((author) => checkUnique('author', author.slug));
	categories.forEach((category) => checkUnique('category', category.slug));
	tags.forEach((tag) => checkUnique('tag', tag.slug));
	collections.forEach((collection) => checkUnique('collection', collection.slug));
	articles.forEach((article) => checkUnique('article', article.slug));

	collections.forEach((collection) => {
		if (!authorById.has(collection.curatorId)) {
			errors.push(`Colección "${collection.slug}": curador inexistente (${collection.curatorId})`);
		}
	});

	articles.forEach((article) => {
		const where = `Artículo "${article.slug}"`;

		if (!VALID_STATUSES.includes(article.status)) {
			errors.push(`${where}: estado inválido (${article.status})`);
		}
		if (!authorById.has(article.authorId)) {
			errors.push(`${where}: autor inexistente (${article.authorId})`);
		}
		if (!categoryById.has(article.categoryId)) {
			errors.push(`${where}: categoría inexistente (${article.categoryId})`);
		}
		if (article.collectionId && !collectionById.has(article.collectionId)) {
			errors.push(`${where}: colección inexistente (${article.collectionId})`);
		}
		article.tagIds.forEach((tagId) => {
			if (!tagById.has(tagId)) errors.push(`${where}: etiqueta inexistente (${tagId})`);
		});
		article.relatedIds.forEach((relatedId) => {
			if (!articleById.has(relatedId)) {
				errors.push(`${where}: relacionado inexistente (${relatedId})`);
			}
			if (relatedId === article.id) errors.push(`${where}: se relaciona consigo mismo`);
		});
		if (article.status === 'published' && !article.publishedAt) {
			errors.push(`${where}: publicado sin fecha de publicación`);
		}
		if (article.status === 'draft' && article.publishedAt) {
			errors.push(`${where}: borrador con fecha de publicación`);
		}
	});

	if (errors.length > 0) {
		throw new Error(`Catálogo inválido:\n- ${errors.join('\n- ')}`);
	}
}

validateCatalog();

export const resolveArticle = (article: Article): ResolvedArticle => {
	const collection = article.collectionId ? collectionById.get(article.collectionId) ?? null : null;
	return {
		...article,
		author: authorById.get(article.authorId)!,
		category: categoryById.get(article.categoryId)!,
		tags: article.tagIds.map((tagId) => tagById.get(tagId)!),
		collection,
		curator: collection ? authorById.get(collection.curatorId) ?? null : null,
		related: article.relatedIds
			.map((relatedId) => articleById.get(relatedId)!)
			.filter((related) => related.status === 'published'),
	};
};

const byPublishedDesc = (a: Article, b: Article) =>
	new Date(b.publishedAt ?? b.createdAt).getTime() - new Date(a.publishedAt ?? a.createdAt).getTime();

export const publishedArticles = articles
	.filter((article) => article.status === 'published')
	.sort(byPublishedDesc);

export const unpublishedArticles = articles
	.filter((article) => article.status !== 'published')
	.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

export const publishedByAuthor = (authorId: string) =>
	publishedArticles.filter((article) => article.authorId === authorId);

export const publishedByCollection = (collectionId: string) =>
	publishedArticles.filter((article) => article.collectionId === collectionId);

export const publishedByTag = (tagId: string) =>
	publishedArticles.filter((article) => article.tagIds.includes(tagId));
