import React from "react";
import { Bookmark, Tag } from "lucide-react";
import type { BlogPost } from "../blog";

export default function ArticleContent({ post }: { post: BlogPost }) {
    return (
        <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-2xl shadow-[0_12px_48px_rgba(0,0,0,0.4)] p-6 sm:p-10 space-y-8 text-[16px] sm:text-[17px] leading-relaxed">
            <p className="text-lg text-slate-100 font-medium border-l-2 border-emerald-400/80 pl-5 py-2 bg-emerald-500/5 rounded-r-2xl leading-relaxed">
                {post.excerpt}
            </p>

            <div className="space-y-6">
                {post.contentPreview.map((paragraph: string, index: number) => (
                    <p key={index} className="text-slate-300/95 font-normal">
                        {paragraph}
                    </p>
                ))}
            </div>

            {post.highlights && post.highlights.length > 0 && (
                <section
                    className="my-4 p-6 rounded-2xl border border-emerald-500/15 bg-gradient-to-br from-emerald-500/10 to-transparent"
                    aria-label="Key Highlights"
                >
                    <h3 className="text-sm font-semibold tracking-wider uppercase text-emerald-300/90 mb-4 flex items-center gap-2">
                        <Bookmark size={14} /> Key highlights
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                        {post.highlights.map((highlight: string, index: number) => (
                            <li key={index} className="flex items-start gap-2 text-slate-200">
                                <span className="text-emerald-400 mt-0.5 font-bold" aria-hidden="true">
                                    ✓
                                </span>
                                <span>{highlight}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {post.tags && post.tags.length > 0 && (
                <footer className="pt-2 flex flex-wrap items-center gap-2">
                    <Tag size={13} className="text-slate-500 mr-1" aria-hidden="true" />
                    {post.tags.map((tag: string, index: number) => (
                        <span
                            key={index}
                            className="text-xs font-medium text-slate-300 bg-white/5 border border-white/10 px-2.5 py-1 rounded-full"
                        >
                            #{tag}
                        </span>
                    ))}
                </footer>
            )}
        </div>
    );
}