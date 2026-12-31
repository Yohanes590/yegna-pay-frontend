"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    ArrowLeft,
    ArrowRight,
    Bookmark,
    Check,
    ChevronRight,
    Copy,
    Focus,
    Minus,
    Plus,
    Share2,
    Sparkles,
} from "lucide-react";
import { motion, useScroll, useSpring } from "framer-motion";
import { BRAND_LOGO_SRC } from "@/lib/brand";
import { resolvePostSlug, type BlogPost } from "../blog";

type ReaderPost = Pick<
    BlogPost,
    "title" | "description" | "excerpt" | "contentPreview" | "highlights" | "category" | "tags" | "date" | "readingTime" | "imageUrl"
> & { slug?: string };

type ChapterBlock = { kind: "p" | "li"; text: string };
type Chapter = { id: string; number: number; title: string; blocks: ChapterBlock[] };

function looksLikeHeading(text: string) {
    const value = text.trim();
    const words = value.split(/\s+/).filter(Boolean);
    if (!value || value.length > 88 || words.length > 12) return false;
    if (/[.:]$/.test(value)) return false;
    return true;
}

function looksLikeListItem(text: string) {
    const value = text.trim();
    return value.length <= 110 && /[.]$/.test(value) && value.split(/\s+/).length <= 14;
}

function buildChapters(paragraphs: string[]): Chapter[] {
    const chapters: Chapter[] = [];
    let current: Chapter | null = null;

    const startChapter = (title: string) => {
        current = {
            id: `chapter-${chapters.length + 1}`,
            number: chapters.length + 1,
            title,
            blocks: [],
        };
        chapters.push(current);
    };

    paragraphs.forEach((raw, index) => {
        const text = raw.trim();
        if (!text) return;
        if (looksLikeHeading(text)) {
            startChapter(text.replace(/[?:]$/, ""));
            return;
        }
        if (!current) {
            const words = text.split(/\s+/).filter(Boolean);
            startChapter(words.slice(0, 7).join(" ") + (words.length > 7 ? "…" : "") || `Chapter ${index + 1}`);
        }
        const previous = current!.blocks[current!.blocks.length - 1]?.text || "";
        const inList = /:$/.test(previous) || current!.blocks[current!.blocks.length - 1]?.kind === "li";
        current!.blocks.push({ kind: inList && looksLikeListItem(text) ? "li" : "p", text });
    });

    const usable = chapters.filter((chapter) => chapter.blocks.length > 0 || chapter.title);
    if (usable.length === 1 && usable[0].blocks.length > 2) {
        const blocks = usable[0].blocks;
        const chunked: Chapter[] = [];
        for (let i = 0; i < blocks.length; i += 2) {
            const slice = blocks.slice(i, i + 2);
            const words = slice[0].text.split(/\s+/).filter(Boolean);
            chunked.push({
                id: `chapter-${chunked.length + 1}`,
                number: chunked.length + 1,
                title: words.slice(0, 7).join(" ") + (words.length > 7 ? "…" : ""),
                blocks: slice,
            });
        }
        return chunked;
    }
    return usable;
}

export default function ArticleReader({
    post,
    slug,
    related,
    previous,
    next,
}: {
    post: ReaderPost;
    slug: string;
    related: Array<Pick<BlogPost, "title" | "slug" | "category" | "readingTime" | "description">>;
    previous?: { title: string; slug: string } | null;
    next?: { title: string; slug: string } | null;
}) {
    const articleRef = useRef<HTMLElement | null>(null);
    const { scrollYProgress } = useScroll({ target: articleRef, offset: ["start start", "end end"] });
    const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });

    const chapters = useMemo(() => buildChapters(post.contentPreview), [post.contentPreview]);

    const [activeId, setActiveId] = useState(chapters[0]?.id || "opening");
    const [fontSize, setFontSize] = useState(17);
    const [focusMode, setFocusMode] = useState(false);
    const [copied, setCopied] = useState(false);
    const [checked, setChecked] = useState<Record<number, boolean>>({});
    const [seen, setSeen] = useState<Record<string, boolean>>({});
    const [mounted, setMounted] = useState(false);
    const [failedBannerSrc, setFailedBannerSrc] = useState<string | null>(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    const showBanner = Boolean(post.imageUrl?.trim()) && failedBannerSrc !== post.imageUrl;

    const storageKey = `yp-blog-progress:${slug}`;

    useEffect(() => {
        try {
            const raw = localStorage.getItem(storageKey);
            if (raw) {
                const parsed = JSON.parse(raw) as { checked?: Record<number, boolean>; seen?: Record<string, boolean> };
                if (parsed.checked) setChecked(parsed.checked);
                if (parsed.seen) setSeen(parsed.seen);
            }
        } catch {
            /* ignore */
        }
    }, [storageKey]);

    useEffect(() => {
        localStorage.setItem(storageKey, JSON.stringify({ checked, seen }));
    }, [checked, seen, storageKey]);

    useEffect(() => {
        const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));
        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
                const id = visible?.target.getAttribute("data-chapter");
                if (id) {
                    setActiveId(id);
                    setSeen((current) => (current[id] ? current : { ...current, [id]: true }));
                }
            },
            { rootMargin: "-25% 0px -55% 0px", threshold: [0.2, 0.5, 0.8] }
        );
        nodes.forEach((node) => observer.observe(node));
        return () => observer.disconnect();
    }, [chapters.length]);

    const jump = useCallback((id: string) => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, []);

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
            const ids = ["opening", ...chapters.map((chapter) => chapter.id), "takeaways"];
            const index = Math.max(0, ids.indexOf(activeId));
            if (event.key === "ArrowDown" || event.key === "j") {
                event.preventDefault();
                jump(ids[Math.min(ids.length - 1, index + 1)]);
            }
            if (event.key === "ArrowUp" || event.key === "k") {
                event.preventDefault();
                jump(ids[Math.max(0, index - 1)]);
            }
            if (event.key === "f") setFocusMode((value) => !value);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [activeId, chapters, jump]);

    const highlightCount = post.highlights?.length || 0;
    const checkedCount = Object.values(checked).filter(Boolean).length;
    const chapterProgress = chapters.length
        ? Math.min(100, Math.round((chapters.filter((chapter) => seen[chapter.id]).length / chapters.length) * 100))
        : 0;

    const share = async () => {
        const url = window.location.href;
        try {
            if (navigator.share) {
                await navigator.share({ title: post.title, text: post.description, url });
                return;
            }
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            /* cancelled */
        }
    };

    const copyChapter = async (text: string) => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1400);
    };

    return (
        <div className={focusMode ? "bg-[#020617]" : ""}>
            {mounted ? (
                <motion.div
                    className="fixed top-0 left-0 right-0 z-[60] h-1 origin-left bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300"
                    style={{ scaleX: progress }}
                />
            ) : (
                <div className="fixed top-0 left-0 right-0 z-[60] h-1 bg-transparent" />
            )}

            <div className="sticky top-[4.5rem] z-30 border-b border-white/10 bg-[#030712]/80 backdrop-blur-xl">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                    <p className="text-[11px] font-medium tracking-wide text-slate-400">
                        Reading {chapterProgress}% · use <kbd className="rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">J</kbd> /{" "}
                        <kbd className="rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">K</kbd> to move chapters
                    </p>
                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => setFontSize((size) => Math.max(15, size - 1))}
                            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/10"
                            aria-label="Decrease text size"
                        >
                            <Minus size={14} />
                        </button>
                        <button
                            type="button"
                            onClick={() => setFontSize((size) => Math.min(22, size + 1))}
                            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/10"
                            aria-label="Increase text size"
                        >
                            <Plus size={14} />
                        </button>
                        <button
                            type="button"
                            onClick={() => setFocusMode((value) => !value)}
                            className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${focusMode ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300" : "border-white/10 bg-white/5 text-slate-300"}`}
                        >
                            <span className="inline-flex items-center gap-1.5">
                                <Focus size={13} /> {focusMode ? "Focus on" : "Focus"}
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={share}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:bg-white/10"
                        >
                            {copied ? <Check size={13} className="text-emerald-400" /> : <Share2 size={13} />}
                            {copied ? "Copied" : "Share"}
                        </button>
                    </div>
                </div>
            </div>

            <article ref={articleRef} className="relative mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 pt-10 pb-24 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)]">
                {!focusMode && (
                    <aside className="hidden lg:block">
                        <div className="sticky top-36 space-y-4">
                            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-400/80">On this page</p>
                            <nav className="max-h-[calc(100vh-12rem)] space-y-1 overflow-y-auto pr-1">
                                <button
                                    type="button"
                                    onClick={() => jump("opening")}
                                    className={`block w-full rounded-xl px-3 py-2 text-left text-xs ${activeId === "opening" ? "bg-emerald-500/15 text-emerald-200" : "text-slate-500 hover:text-slate-200"}`}
                                >
                                    Opening
                                </button>
                                {chapters.map((chapter) => (
                                    <button
                                        key={chapter.id}
                                        type="button"
                                        onClick={() => jump(chapter.id)}
                                        className={`flex w-full items-start gap-2 rounded-xl px-3 py-2 text-left text-xs ${activeId === chapter.id ? "bg-emerald-500/15 text-emerald-200" : "text-slate-500 hover:text-slate-200"}`}
                                    >
                                        <span className="font-mono text-[10px] text-emerald-400/70">{String(chapter.number).padStart(2, "0")}</span>
                                        <span className="line-clamp-2">{chapter.title}</span>
                                    </button>
                                ))}
                                {highlightCount > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => jump("takeaways")}
                                        className={`block w-full rounded-xl px-3 py-2 text-left text-xs ${activeId === "takeaways" ? "bg-emerald-500/15 text-emerald-200" : "text-slate-500 hover:text-slate-200"}`}
                                    >
                                        Takeaways
                                    </button>
                                )}
                            </nav>
                        </div>
                    </aside>
                )}

                <div className={focusMode ? "mx-auto max-w-2xl lg:col-span-2" : ""}>
                    <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs font-medium text-slate-500">
                        <Link href="/blog" className="hover:text-emerald-300">
                            Blog
                        </Link>
                        <ChevronRight size={12} />
                        <span className="truncate text-slate-400">{post.title}</span>
                    </nav>

                    <header
                        className={`relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-emerald-500/15 via-white/[0.04] to-cyan-500/10 ${
                            showBanner ? "" : "p-6 sm:p-10"
                        }`}
                    >
                        <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-emerald-400/20 blur-3xl" />
                        {showBanner ? (
                            <figure className="relative aspect-[16/10] max-h-[460px] w-full overflow-hidden border-b border-white/10 bg-[#040914] sm:aspect-[16/9] lg:aspect-[21/9]">
                                <img
                                    src={post.imageUrl}
                                    alt={post.title}
                                    width={1600}
                                    height={900}
                                    fetchPriority="high"
                                    loading="eager"
                                    decoding="async"
                                    onError={() => setFailedBannerSrc(post.imageUrl ?? null)}
                                    className="h-full w-full object-cover object-center"
                                />
                                <div
                                    aria-hidden
                                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#030712]/70 to-transparent"
                                />
                            </figure>
                        ) : null}
                        <div className={`relative space-y-5 ${showBanner ? "p-6 sm:p-10" : ""}`}>
                            <div className="flex flex-wrap items-center gap-3">
                                <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                                    {post.category}
                                </span>
                                <span className="text-xs text-slate-400">{post.date}</span>
                                <span className="text-xs text-slate-500">{post.readingTime}</span>
                            </div>
                            <h1 className="max-w-3xl text-3xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl">{post.title}</h1>
                            <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">{post.description}</p>
                            <div className="flex items-center gap-3 pt-2">
                                <Image src={BRAND_LOGO_SRC} alt="Yegna Pay" width={40} height={40} className="h-10 w-10 object-contain" />
                                <div>
                                    <p className="text-sm font-semibold text-white">Yegna Pay Engineering</p>
                                    <p className="text-xs text-slate-500">Product notes you can actually finish</p>
                                </div>
                            </div>
                        </div>
                    </header>

                    <section id="opening" data-chapter="opening" className="mt-10 scroll-mt-36">
                        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-400/80">Start here</p>
                        <blockquote
                            className="rounded-3xl border border-emerald-400/20 bg-emerald-500/8 px-6 py-6 text-lg leading-relaxed text-slate-100 sm:text-xl"
                            style={{ fontSize: fontSize + 2 }}
                        >
                            {post.excerpt}
                        </blockquote>
                    </section>

                    <div className="mt-12 space-y-8">
                        {chapters.map((chapter) => (
                            <motion.section
                                key={chapter.id}
                                id={chapter.id}
                                data-chapter={chapter.id}
                                initial={mounted ? { opacity: 0, y: 18 } : false}
                                whileInView={mounted ? { opacity: 1, y: 0 } : undefined}
                                viewport={{ once: true, amount: 0.25 }}
                                transition={{ duration: 0.45 }}
                                className={`group scroll-mt-36 rounded-[1.75rem] border p-5 sm:p-8 ${
                                    activeId === chapter.id
                                        ? "border-emerald-400/30 bg-white/[0.06] shadow-[0_20px_60px_rgba(16,185,129,0.12)]"
                                        : "border-white/10 bg-white/[0.03]"
                                }`}
                            >
                                <div className="mb-4 flex items-start justify-between gap-3">
                                    <div>
                                        <p className="font-mono text-[11px] font-bold tracking-[0.2em] text-emerald-400">
                                            CHAPTER {String(chapter.number).padStart(2, "0")}
                                        </p>
                                        <h2 className="mt-1 text-lg font-semibold text-white sm:text-xl">{chapter.title}</h2>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => copyChapter([chapter.title, ...chapter.blocks.map((block) => block.text)].join("\n\n"))}
                                        className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-400 opacity-100 hover:text-white sm:opacity-0 sm:group-hover:opacity-100"
                                        aria-label="Copy chapter"
                                    >
                                        <Copy size={14} />
                                    </button>
                                </div>
                                <div className="space-y-4">
                                    {chapter.blocks.map((block, blockIndex) =>
                                        block.kind === "li" ? (
                                            <p key={blockIndex} className="flex items-start gap-3 leading-7 text-slate-300" style={{ fontSize }}>
                                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                                                {block.text}
                                            </p>
                                        ) : (
                                            <p key={blockIndex} className="leading-8 text-slate-300" style={{ fontSize }}>
                                                {block.text}
                                            </p>
                                        )
                                    )}
                                </div>
                            </motion.section>
                        ))}
                    </div>

                    {highlightCount > 0 && (
                        <section id="takeaways" data-chapter="takeaways" className="mt-12 scroll-mt-36 rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-6 sm:p-8">
                            <div className="mb-5 flex items-center justify-between gap-3">
                                <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-emerald-300">
                                    <Bookmark size={14} /> Tap what stuck
                                </h3>
                                <span className="text-xs text-slate-500">
                                    {checkedCount}/{highlightCount} saved
                                </span>
                            </div>
                            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {post.highlights!.map((highlight, index) => {
                                    const on = Boolean(checked[index]);
                                    return (
                                        <li key={index}>
                                            <button
                                                type="button"
                                                onClick={() => setChecked((current) => ({ ...current, [index]: !current[index] }))}
                                                className={`flex w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition ${
                                                    on
                                                        ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-100"
                                                        : "border-white/10 bg-black/20 text-slate-300 hover:border-emerald-400/20"
                                                }`}
                                            >
                                                <span className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border ${on ? "border-emerald-300 bg-emerald-400 text-slate-950" : "border-white/20"}`}>
                                                    {on ? <Check size={12} /> : <Sparkles size={11} />}
                                                </span>
                                                {highlight}
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    )}

                    {post.tags?.length > 0 && (
                        <div className="mt-8 flex flex-wrap gap-2">
                            {post.tags.map((tag) => (
                                <span key={tag} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    )}

                    <div className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {previous ? (
                            <Link href={`/blog/${previous.slug}`} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 hover:border-emerald-400/30">
                                <p className="flex items-center gap-1 text-[11px] uppercase tracking-wider text-slate-500">
                                    <ArrowLeft size={12} /> Previous
                                </p>
                                <p className="mt-2 text-sm font-semibold text-white">{previous.title}</p>
                            </Link>
                        ) : (
                            <div />
                        )}
                        {next ? (
                            <Link href={`/blog/${next.slug}`} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-right hover:border-emerald-400/30">
                                <p className="flex items-center justify-end gap-1 text-[11px] uppercase tracking-wider text-slate-500">
                                    Next <ArrowRight size={12} />
                                </p>
                                <p className="mt-2 text-sm font-semibold text-white">{next.title}</p>
                            </Link>
                        ) : null}
                    </div>

                    {related.length > 0 && (
                        <section className="mt-14">
                            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-400">Keep reading</h3>
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                {related.map((item) => (
                                    <Link
                                        key={resolvePostSlug(item)}
                                        href={`/blog/${resolvePostSlug(item)}`}
                                        className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 hover:border-emerald-400/25"
                                    >
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">{item.category}</p>
                                        <p className="mt-2 line-clamp-2 text-sm font-semibold text-white">{item.title}</p>
                                        <p className="mt-2 text-xs text-slate-500">{item.readingTime}</p>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}

                    <div className="mt-12 flex flex-col items-center justify-between gap-4 text-xs font-medium text-slate-500 sm:flex-row">
                        <Link href="/blog" className="text-emerald-400 hover:text-emerald-300">
                            ← Back to all posts
                        </Link>
                        <Link href="/documentation" className="hover:text-slate-300">
                            API documentation →
                        </Link>
                    </div>
                </div>
            </article>
        </div>
    );
}
