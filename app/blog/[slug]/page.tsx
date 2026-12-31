import { Metadata } from "next";
import { notFound } from "next/navigation";
import NavigationBarRender from "@/components/landing-page/nav-bar";
import { resolvePostSlug } from "../blog";
import { fetchBlogPosts } from "@/lib/fetch-blog-posts";
import ArticleReader from "./article-reader";

interface Props {
    params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
    const posts = await fetchBlogPosts();
    return posts.map((post) => ({
        slug: resolvePostSlug(post),
    }));
}

function findPostByIdentifier(posts: Awaited<ReturnType<typeof fetchBlogPosts>>, identifier: string) {
    return posts.findIndex(
        (p) => resolvePostSlug(p) === identifier || p.rawId === identifier || String(p.id) === identifier
    );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const posts = await fetchBlogPosts();
    const index = findPostByIdentifier(posts, slug);
    const post = index >= 0 ? posts[index] : undefined;

    if (!post) return {};

    const siteUrl = "https://yegnapay.com";
    const articleUrl = `${siteUrl}/blog/${resolvePostSlug(post)}`;
    const ogImage = post.imageUrl
        ? post.imageUrl.startsWith("http://") || post.imageUrl.startsWith("https://")
            ? post.imageUrl
            : `${siteUrl}${post.imageUrl.startsWith("/") ? "" : "/"}${post.imageUrl}`
        : undefined;

    return {
        title: `${post.title} | Yegna Pay Blog`,
        description: post.description,
        alternates: {
            canonical: articleUrl,
        },
        openGraph: {
            title: post.title,
            description: post.description,
            url: articleUrl,
            siteName: "Yegna Pay",
            type: "article",
            publishedTime: new Date(post.date).toISOString(),
            authors: ["Yegna Pay Core Engineering"],
            tags: post.tags,
            ...(ogImage ? { images: [{ url: ogImage }] } : {}),
        },
        twitter: {
            card: "summary_large_image",
            title: post.title,
            description: post.description,
            ...(ogImage ? { images: [ogImage] } : {}),
        },
    };
}

export default async function BlogDetails({ params }: Props) {
    const { slug } = await params;
    const posts = await fetchBlogPosts();
    const index = findPostByIdentifier(posts, slug);
    const post = index >= 0 ? posts[index] : undefined;

    if (!post) {
        notFound();
    }

    const resolvedSlug = resolvePostSlug(post);
    const previousPost = index > 0 ? posts[index - 1] : null;
    const nextPost = index < posts.length - 1 ? posts[index + 1] : null;
    const related = posts.filter((item) => resolvePostSlug(item) !== resolvedSlug).slice(0, 3);

    return (
        <>
            <NavigationBarRender />
            <div className="min-h-screen bg-[#030712] text-slate-300 font-sans antialiased selection:bg-emerald-500/25 relative">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_45%_at_50%_0%,rgba(16,185,129,0.16),transparent)] pointer-events-none" />
                <div className="absolute top-40 right-0 w-80 h-80 rounded-full bg-cyan-500/10 blur-[100px] pointer-events-none" />
                <div className="relative z-10">
                    <ArticleReader
                        post={post}
                        slug={resolvedSlug}
                        related={related}
                        previous={previousPost ? { title: previousPost.title, slug: resolvePostSlug(previousPost) } : null}
                        next={nextPost ? { title: nextPost.title, slug: resolvePostSlug(nextPost) } : null}
                    />
                </div>
            </div>
        </>
    );
}
