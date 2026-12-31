export function getPostSlug(title: string): string {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .trim();
}

export type BlogPost = {
    id: number;
    rawId?: string;
    slug?: string;
    title: string;
    description: string;
    excerpt: string;
    contentPreview: string[];
    highlights?: string[];
    category: string;
    tags: string[];
    date: string;
    readingTime: string;
    imageUrl?: string;
    imageKey?: string;
};

/** Published posts come from the merchant API (`/api/config/blog`). */
export const BLOG_POSTS: BlogPost[] = [];

export function resolvePostSlug(post: { slug?: string; title: string }): string {
    return post.slug?.trim() ? post.slug : getPostSlug(post.title);
}