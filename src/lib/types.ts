export type ArticleStatus = 'published' | 'draft' | 'archived';

export interface Author {
	id: string;
	slug: string;
	name: string;
	role: string;
	bio: string;
}

export interface Category {
	id: string;
	slug: string;
	name: string;
	description: string;
	accent: string;
}

export interface Tag {
	id: string;
	slug: string;
	name: string;
}

export interface Collection {
	id: string;
	slug: string;
	title: string;
	description: string;
	curatorId: string;
}

export interface Article {
	id: string;
	slug: string;
	title: string;
	description: string;
	content: string[];
	coverImage: string;
	authorId: string;
	categoryId: string;
	tagIds: string[];
	collectionId: string | null;
	status: ArticleStatus;
	createdAt: string;
	publishedAt: string | null;
	relatedIds: string[];
}

export interface ResolvedArticle extends Article {
	author: Author;
	category: Category;
	tags: Tag[];
	collection: Collection | null;
	curator: Author | null;
	related: Article[];
}
