import Link from "next/link";
import { ArrowRight, Calendar, Clock } from "lucide-react";
import { fetchBlogPosts } from "@/lib/fetch-blog-posts";
import { resolvePostSlug } from "@/app/blog/blog";

export default async function LandingBlogSection() {
    const posts = (await fetchBlogPosts()).slice(0, 3);
    if (posts.length === 0) return null;

    return (
        <section
            id="blog"
            className="relative py-20 lg:py-28 border-t border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#070b10] overflow-hidden"
        >
            <div
                aria-hidden
                className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl dark:bg-emerald-500/15"
            />
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-10">
                    <div className="space-y-3 max-w-xl">
                        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#059669] dark:text-[#34d399]">
                            From the blog
                        </p>
                        <h2 className="font-sans text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
                            Read what we ship and how verification works.
                        </h2>
                        <p className="text-slate-600 dark:text-[#94a3b8] text-base leading-relaxed">
                            Product notes and integration guides published from the Yegna Pay admin—no placeholder articles.
                        </p>
                    </div>
                    <Link
                        href="/blog"
                        className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl text-sm font-semibold bg-white/80 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 backdrop-blur-md text-[#059669] dark:text-[#34d399] hover:border-emerald-500/40 transition-colors shrink-0"
                    >
                        Read all blogs
                        <ArrowRight size={16} />
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {posts.map((post) => (
                        <Link
                            key={post.id}
                            href={`/blog/${resolvePostSlug(post)}`}
                            className="group relative flex flex-col rounded-2xl p-6 border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] backdrop-blur-xl shadow-lg shadow-slate-200/40 dark:shadow-black/40 hover:border-emerald-500/30 hover:bg-white/90 dark:hover:bg-white/[0.07] transition-all duration-300"
                        >
                            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400 mb-3">
                                {post.category}
                            </span>
                            <h3 className="text-lg font-bold text-slate-950 dark:text-white leading-snug line-clamp-2 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                                {post.title}
                            </h3>
                            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-3 flex-1 leading-relaxed">
                                {post.description}
                            </p>
                            <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-white/10 flex items-center justify-between text-xs text-slate-500 dark:text-slate-500">
                                <span className="flex items-center gap-1">
                                    <Calendar size={12} /> {post.date}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Clock size={12} /> {post.readingTime}
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}