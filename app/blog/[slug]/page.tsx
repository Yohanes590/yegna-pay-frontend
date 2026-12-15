import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Calendar, Clock, ChevronRight } from "lucide-react";
import NavigationBarRender from "@/components/landing-page/nav-bar";
import { resolvePostSlug } from "../blog";
import { fetchBlogPosts } from "@/lib/fetch-blog-posts";
import ArticleContent from "./article-content";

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
    const post = posts.find((p) => resolvePostSlug(p) === slug);

    if (!post) {
        notFound();
    }

    return (
        <>
            <NavigationBarRender />
            <div className="min-h-screen bg-[#030712] text-slate-300 font-sans antialiased selection:bg-emerald-500/25 pb-32 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_45%_at_50%_0%,rgba(16,185,129,0.16),transparent)] pointer-events-none" />
                <div className="absolute top-40 right-0 w-80 h-80 rounded-full bg-cyan-500/10 blur-[100px] pointer-events-none" />

                <div className="max-w-3xl mx-auto px-6 pt-28 relative z-10">
                    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-10">
                        <Link href="/blog" className="hover:text-emerald-300 transition-colors">
                            Blog
                        </Link>
                        <ChevronRight size={12} className="text-slate-600" />
                        <span className="text-slate-400 truncate max-w-[250px] sm:max-w-none">{post.title}</span>
                    </nav>

                    <article>
                        <header className="mb-8 space-y-5">
                            <div className="flex flex-wrap items-center gap-3">
                                <span className="text-xs font-semibold text-emerald-300 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                                    {post.category}
                                </span>
                                <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
                                    <span className="flex items-center gap-1.5">
                                        <Calendar size={13} />
                                        <time dateTime={new Date(post.date).toISOString().split("T")[0]}>{post.date}</time>
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <Clock size={13} /> {post.readingTime}
                                    </span>
                                </div>
                            </div>

                            <h1 className="text-3xl sm:text-4xl md:text-[2.75rem] font-bold tracking-tight text-white leading-[1.12]">
                                {post.title}
                            </h1>
                        </header>

                        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl px-4 py-3 mb-8">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-300 flex items-center justify-center font-bold text-slate-950 shadow-lg shadow-emerald-500/20">
                                    YP
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-slate-100">Yegna Pay Engineering</p>
                                    <p className="text-xs text-slate-500">Product &amp; infrastructure</p>
                                </div>
                            </div>
                        </div>

                        <ArticleContent post={post} />
                    </article>

                    <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-between items-center text-xs font-medium text-slate-500">
                        <Link href="/blog" className="text-emerald-400 hover:text-emerald-300 transition-colors">
                            ← Back to all posts
                        </Link>
                        <Link href="/documentation" className="hover:text-slate-300 transition-colors">
                            API documentation →
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}