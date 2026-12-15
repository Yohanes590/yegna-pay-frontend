import type { BlogPost } from "@/app/blog/blog";

function normalizeApiPost(raw: Record<string, unknown>): BlogPost | null {
    if (raw.published === false) return null;
    if (typeof raw.title !== "string" || !raw.title.trim()) return null;
    const id = typeof raw.id === "number" ? raw.id : Number(raw.id) || Date.now();
    const slug = typeof raw.slug === "string" && raw.slug.trim() ? raw.slug.trim() : undefined;
    return {
        id,
        ...(slug ? { slug } : {}),
        title: raw.title,
        description: String(raw.description || ""),
        excerpt: String(raw.excerpt || raw.description || ""),
        contentPreview: Array.isArray(raw.contentPreview) ? raw.contentPreview.map(String) : [],
        highlights: Array.isArray(raw.highlights) ? raw.highlights.map(String) : [],
        category: String(raw.category || "Guides"),
        tags: Array.isArray(raw.tags) ? raw.tags.map(String) : [],
        date: String(raw.date || new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })),
        readingTime: String(raw.readingTime || "5 min read"),
    };
}

export async function fetchBlogPosts(): Promise<BlogPost[]> {
    try {
        const { getBackendUrl } = await import("@/lib/backend-url");
        const base = getBackendUrl();
        const res = await fetch(`${base}/api/config/blog`, { next: { revalidate: 120 } });
        if (!res.ok) return [];
        const data = (await res.json()) as { posts?: Record<string, unknown>[] };
        if (!Array.isArray(data.posts)) return [];
        return data.posts.map((row) => normalizeApiPost(row)).filter((p): p is BlogPost => p !== null);
    } catch {
        return [];
    }
}