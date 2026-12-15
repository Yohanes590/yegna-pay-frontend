"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Calendar, Clock, ArrowUpRight, Inbox } from "lucide-react";
import { resolvePostSlug } from "./blog";

interface BlogPost {
    id: number;
    slug?: string;
    title: string;
    description: string;
    category: string;
    date: string;
    readingTime: string;
}

interface BlogCollectionClientProps {
    initialPosts: BlogPost[];
}

export default function BlogCollectionClient({ initialPosts }: BlogCollectionClientProps) {
    const [activeCategory, setActiveCategory] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");

    const categories = useMemo(() => {
        const set = new Set(initialPosts.map((p) => p.category).filter(Boolean));
        return ["All", ...Array.from(set).sort()];
    }, [initialPosts]);

    const filteredPosts = initialPosts.filter((post) => {
        const matchesCategory = activeCategory === "All" || post.category === activeCategory;
        const matchesSearch =
            !searchQuery.trim() ||
            post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            post.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    return (
        <>
            <section className="max-w-7xl mx-auto px-6 mb-12 relative z-10">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-2xl shadow-[0_8px_40px_rgba(0,0,0,0.45)] px-4 py-4 sm:px-6 sm:py-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="relative w-full md:w-96">
                            <input
                                type="text"
                                placeholder="Search articles or topics..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-2.5 pl-10 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-400/40 focus:ring-2 focus:ring-emerald-500/15 transition-all"
                            />
                            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                        </div>
                        <div className="flex flex-wrap gap-1.5 items-center" role="tablist" aria-label="Filter blog posts by category">
                            {categories.map((category) => (
                                <button
                                    key={category}
                                    role="tab"
                                    aria-selected={activeCategory === category}
                                    onClick={() => setActiveCategory(category)}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-tight border transition-all duration-150 ${
                                        activeCategory === category
                                            ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.15)]"
                                            : "bg-white/5 border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/20"
                                    }`}
                                >
                                    {category}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <main className="max-w-7xl mx-auto px-6 pb-32 relative z-10">
                {initialPosts.length === 0 ? (
                    <div className="text-center py-24 rounded-3xl border border-dashed border-white/15 bg-white/[0.02] backdrop-blur-xl max-w-lg mx-auto">
                        <Inbox size={28} className="mx-auto text-slate-500 mb-4" />
                        <p className="text-slate-300 font-semibold">No posts published yet</p>
                        <p className="text-slate-500 text-sm mt-2 px-6">New articles appear here when your team publishes from the admin console.</p>
                    </div>
                ) : filteredPosts.length === 0 ? (
                    <div className="text-center py-20 rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl max-w-sm mx-auto">
                        <Inbox size={22} className="mx-auto text-slate-500 mb-3" />
                        <p className="text-slate-400 font-semibold text-sm">No articles matched your criteria</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredPosts.map((post, index) => (
                            <Link
                                key={post.id}
                                href={`/blog/${resolvePostSlug(post)}`}
                                className="group relative flex flex-col justify-between min-h-[280px] p-6 rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.08] to-white/[0.02] backdrop-blur-2xl shadow-[0_12px_48px_rgba(0,0,0,0.35)] hover:border-emerald-400/25 hover:shadow-[0_16px_56px_rgba(16,185,129,0.12)] transition-all duration-300 overflow-hidden"
                            >
                                <div
                                    aria-hidden
                                    className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-emerald-500/10 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity"
                                />
                                <div className="relative">
                                    <div className="flex items-center justify-between mb-4 gap-2">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300/90 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                                            {post.category}
                                        </span>
                                        <span className="font-mono text-[10px] text-slate-600">#{String(index + 1).padStart(2, "0")}</span>
                                    </div>
                                    <h2 className="text-xl font-bold tracking-tight text-white mb-3 group-hover:text-emerald-200 transition-colors line-clamp-2 leading-snug">
                                        {post.title}
                                    </h2>
                                    <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">{post.description}</p>
                                </div>
                                <div className="relative flex items-center justify-between mt-8 pt-4 border-t border-white/10 text-xs font-medium text-slate-500">
                                    <div className="flex items-center gap-3">
                                        <span className="flex items-center gap-1">
                                            <Calendar size={12} /> {post.date}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Clock size={12} /> {post.readingTime}
                                        </span>
                                    </div>
                                    <ArrowUpRight
                                        size={16}
                                        className="text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                                    />
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </main>
        </>
    );
}