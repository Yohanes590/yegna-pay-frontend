import type { BlogPost } from "@/app/blog/blog";
import { getBackendUrl, getPublicBackendUrl } from "@/lib/backend-url";

function stablePostId(rawId: unknown, fallback: string): number {
    if (typeof rawId === "number" && Number.isFinite(rawId)) return rawId;
    const text = String(rawId ?? fallback).trim();
    const numeric = Number(text);
    if (text && Number.isFinite(numeric)) return numeric;
    let hash = 0;
    for (let i = 0; i < text.length; i += 1) {
        hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
    }
    return hash || 1;
}

const BACKEND_BLOG_IMAGE_PREFIX = "/api/config/blog/image/";
const FRONTEND_BLOG_IMAGE_PREFIX = "/api/blog/image/";
const SAFE_IMAGE_KEY_RE = /^blog\/([a-zA-Z0-9._-]{1,180})$/;

function resolveBlogImageUrl(rawUrl: unknown, rawKey: unknown): string | undefined {
    if (typeof rawUrl === "string") {
        const trimmed = rawUrl.trim();
        if (trimmed && trimmed.length <= 2048 && !/\s/.test(trimmed)) {
            if (trimmed.startsWith(BACKEND_BLOG_IMAGE_PREFIX)) {
                return `${FRONTEND_BLOG_IMAGE_PREFIX}${trimmed.slice(BACKEND_BLOG_IMAGE_PREFIX.length)}`;
            }
            if (trimmed.startsWith(FRONTEND_BLOG_IMAGE_PREFIX)) {
                return trimmed;
            }
            if (trimmed.startsWith("/api/")) {
                return trimmed;
            }
            try {
                const parsed = new URL(trimmed);
                if (parsed.protocol === "https:" || parsed.protocol === "http:") {
                    if (
                        parsed.pathname.startsWith(BACKEND_BLOG_IMAGE_PREFIX) &&
                        (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
                    ) {
                        return `${FRONTEND_BLOG_IMAGE_PREFIX}${parsed.pathname.slice(BACKEND_BLOG_IMAGE_PREFIX.length)}`;
                    }
                    return parsed.toString();
                }
            } catch {
                // Ignore invalid URL and fall back to imageKey if available
            }
        }
    }

    if (typeof rawKey === "string") {
        const match = SAFE_IMAGE_KEY_RE.exec(rawKey.trim());
        if (match?.[1]) {
            return `${FRONTEND_BLOG_IMAGE_PREFIX}${encodeURIComponent(match[1])}`;
        }
    }

    return undefined;
}

function normalizeApiPost(raw: Record<string, unknown>): BlogPost | null {
    if (raw.published === false) return null;
    if (typeof raw.title !== "string" || !raw.title.trim()) return null;
    const slug = typeof raw.slug === "string" && raw.slug.trim() ? raw.slug.trim() : undefined;
    const rawId =
        typeof raw.id === "string" && raw.id.trim()
            ? raw.id.trim()
            : typeof raw.id === "number" && Number.isFinite(raw.id)
              ? String(raw.id)
              : undefined;
    const id = stablePostId(raw.id, slug || raw.title);
    const imageKey =
        typeof raw.imageKey === "string" && SAFE_IMAGE_KEY_RE.test(raw.imageKey.trim())
            ? raw.imageKey.trim()
            : undefined;
    const imageUrl = resolveBlogImageUrl(raw.imageUrl, imageKey);

    return {
        id,
        ...(rawId ? { rawId } : {}),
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
        ...(imageUrl ? { imageUrl } : {}),
        ...(imageKey ? { imageKey } : {}),
    };
}

function parsePostsPayload(data: unknown): BlogPost[] {
    if (!data || typeof data !== "object") return [];
    const posts = (data as { posts?: unknown[] }).posts;
    if (!Array.isArray(posts)) return [];
    return posts
        .map((row) => (row && typeof row === "object" ? normalizeApiPost(row as Record<string, unknown>) : null))
        .filter((p): p is BlogPost => p !== null);
}

async function fetchUrl(url: string): Promise<BlogPost[]> {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return parsePostsPayload(data);
}

function siteOrigin(): string | null {
    const app = (process.env.NEXT_PUBLIC_APP_URL || "").trim().replace(/\/+$/, "");
    if (app) return app;
    const vercel = (process.env.VERCEL_URL || "").trim();
    if (vercel) return `https://${vercel}`;
    return null;
}

export async function fetchBlogPosts(): Promise<BlogPost[]> {
    const attempts: string[] = [];

    const origin = siteOrigin();
    if (origin) {
        attempts.push(`${origin}/api/blog`);
    }

    try {
        attempts.push(`${getBackendUrl()}/api/config/blog`);
    } catch (error) {
        console.error("[fetchBlogPosts] getBackendUrl:", error);
    }

    attempts.push(`${getPublicBackendUrl()}/api/config/blog`);
    attempts.push("https://apiyegna.yonas.cloud/api/config/blog");

    for (const url of [...new Set(attempts)]) {
        try {
            const posts = await fetchUrl(url);
            if (posts.length > 0) return posts;
        } catch (error) {
            console.error("[fetchBlogPosts] failed", url, error);
        }
    }

    return [];
}