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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const posts = await fetchBlogPosts();
    const post = posts.find((p) => resolvePostSlug(p) === slug);

    if (!post) return {};

    const siteUrl = "https://yegnapay.com";
    const articleUrl = `${siteUrl}/blog/${slug}`;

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
        },
        twitter: {
            card: "summary_large_image",
            title: post.title,
            description: post.description,
        },
    };
}

export default async function BlogDetails({ params }: Props) {
    const { slug } = await params;
    const posts = await fetchBlogPosts();
    const index = posts.findIndex((p) => resolvePostSlug(p) === slug);
    const post = posts[index];

    if (!post) {
        notFound();
    }

    const previousPost = index > 0 ? posts[index - 1] : null;
    const nextPost = index < posts.length - 1 ? posts[index + 1] : null;
    const related = posts.filter((item) => resolvePostSlug(item) !== slug).slice(0, 3);

    return (
        <>
            <NavigationBarRender />
            <div className="min-h-screen bg-[#030712] text-slate-300 font-sans antialiased selection:bg-emerald-500/25 relative">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_45%_at_50%_0%,rgba(16,185,129,0.16),transparent)] pointer-events-none" />
                <div className="absolute top-40 right-0 w-80 h-80 rounded-full bg-cyan-500/10 blur-[100px] pointer-events-none" />
                <div className="relative z-10">
                    <ArticleReader
                        post={post}
                        slug={slug}
                        related={related}
                        previous={previousPost ? { title: previousPost.title, slug: resolvePostSlug(previousPost) } : null}
                        next={nextPost ? { title: nextPost.title, slug: resolvePostSlug(nextPost) } : null}
                    />
                </div>
            </div>
        </>
    );
}
