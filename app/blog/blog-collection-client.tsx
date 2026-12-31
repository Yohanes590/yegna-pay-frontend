"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Search, Calendar, Clock, ArrowUpRight, Inbox, ChevronLeft, ChevronRight, Sparkles, BadgeCheck } from "lucide-react";
import { motion } from "framer-motion";
import { resolvePostSlug } from "./blog";

interface BlogPost {
    id: number;
    rawId?: string;
    slug?: string;
    title: string;
    description: string;
    excerpt?: string;
    highlights?: string[];
    category: string;
    date: string;
    readingTime: string;
    imageUrl?: string;
}

type StorySize = "large" | "wide" | "compact";

function storySize(index: number): StorySize {
    const pattern = index % 5;
    if (pattern === 0) return "large";
    if (pattern === 3) return "wide";
    return "compact";
}

function storySummary(post: BlogPost) {
    return post.excerpt?.trim() || post.description;
}

interface BlogCollectionClientProps {
    initialPosts: BlogPost[];
}

function CategoryRail({
    categories,
    activeCategory,
    onChange,
}: {
    categories: string[];
    activeCategory: string;
    onChange: (category: string) => void;
}) {
    const scrollerRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef({
        pointerId: -1,
        startX: 0,
        startScroll: 0,
        dragging: false,
        moved: false,
    });
    const [edges, setEdges] = useState({ left: false, right: false });
    const [progress, setProgress] = useState({ visible: false, left: 0, width: 100 });

    const updateRail = useCallback(() => {
        const el = scrollerRef.current;
        if (!el) return;

        const max = Math.max(0, el.scrollWidth - el.clientWidth);
        const left = el.scrollLeft;
        const overflow = max > 8;

        setEdges({
            left: overflow && left > 6,
            right: overflow && left < max - 6,
        });

        if (!overflow) {
            setProgress({ visible: false, left: 0, width: 100 });
            return;
        }

        const ratio = el.clientWidth / el.scrollWidth;
        const thumbWidth = Math.max(18, ratio * 100);
        const thumbLeft = (left / max) * (100 - thumbWidth);
        setProgress({ visible: true, left: thumbLeft, width: thumbWidth });
    }, []);

    useEffect(() => {
        const el = scrollerRef.current;
        if (!el) return;

        updateRail();
        const observer = new ResizeObserver(updateRail);
        observer.observe(el);
        el.addEventListener("scroll", updateRail, { passive: true });
        window.addEventListener("resize", updateRail);

        return () => {
            observer.disconnect();
            el.removeEventListener("scroll", updateRail);
            window.removeEventListener("resize", updateRail);
        };
    }, [categories, updateRail]);

    useEffect(() => {
        const el = scrollerRef.current;
        if (!el) return;
        const active = el.querySelector<HTMLElement>('[aria-selected="true"]');
        active?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }, [activeCategory]);

    const scrollByPage = (direction: -1 | 1) => {
        const el = scrollerRef.current;
        if (!el) return;
        el.scrollBy({ left: direction * Math.max(220, el.clientWidth * 0.62), behavior: "smooth" });
    };

    const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.pointerType !== "mouse" || event.button !== 0) return;
        const el = scrollerRef.current;
        if (!el) return;
        dragRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startScroll: el.scrollLeft,
            dragging: true,
            moved: false,
        };
    };

    const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        const state = dragRef.current;
        const el = scrollerRef.current;
        if (!state.dragging || !el || event.pointerId !== state.pointerId) return;

        const delta = event.clientX - state.startX;
        if (Math.abs(delta) > 4) {
            if (!state.moved) {
                el.setPointerCapture(event.pointerId);
            }
            state.moved = true;
            el.scrollLeft = state.startScroll - delta;
        }
    };

    const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
        const state = dragRef.current;
        const el = scrollerRef.current;
        if (event.pointerId !== state.pointerId) return;
        if (el?.hasPointerCapture(event.pointerId)) {
            el.releasePointerCapture(event.pointerId);
        }
        state.dragging = false;
    };

    const onClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
        if (!dragRef.current.moved) return;
        event.preventDefault();
        event.stopPropagation();
        dragRef.current.moved = false;
    };

    return (
        <div className="relative w-full min-w-0">
            <div
                aria-hidden
                className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#071018] via-[#071018]/80 to-transparent transition-opacity duration-300 ${
                    edges.left ? "opacity-100" : "opacity-0"
                }`}
            />
            <div
                aria-hidden
                className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#071018] via-[#071018]/85 to-transparent transition-opacity duration-300 ${
                    edges.right ? "opacity-100" : "opacity-0"
                }`}
            />

            <button
                type="button"
                aria-label="Scroll categories left"
                onClick={() => scrollByPage(-1)}
                className={`absolute left-0 top-1/2 z-20 hidden -translate-y-1/2 sm:flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-black/55 text-slate-200 shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all duration-300 hover:border-emerald-400/35 hover:text-emerald-200 ${
                    edges.left ? "opacity-100 translate-x-0" : "pointer-events-none opacity-0 -translate-x-1"
                }`}
            >
                <ChevronLeft size={14} />
            </button>
            <button
                type="button"
                aria-label="Scroll categories right"
                onClick={() => scrollByPage(1)}
                className={`absolute right-0 top-1/2 z-20 hidden -translate-y-1/2 sm:flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-black/55 text-slate-200 shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all duration-300 hover:border-emerald-400/35 hover:text-emerald-200 ${
                    edges.right ? "opacity-100 translate-x-0" : "pointer-events-none opacity-0 translate-x-1"
                }`}
            >
                <ChevronRight size={14} />
            </button>

            <div
                ref={scrollerRef}
                role="tablist"
                aria-label="Filter blog posts by category"
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onClickCapture={onClickCapture}
                className="scrollbar-none flex w-full cursor-grab items-center gap-1.5 overflow-x-auto overscroll-x-contain scroll-smooth px-1 py-1 active:cursor-grabbing snap-x snap-proximity"
                style={{
                    WebkitOverflowScrolling: "touch",
                    maskImage: `linear-gradient(to right, ${
                        edges.left ? "transparent 0%, rgba(0,0,0,0.2) 14px, #000 64px" : "#000 0%"
                    }, ${
                        edges.right
                            ? "#000 calc(100% - 72px), rgba(0,0,0,0.25) calc(100% - 22px), transparent 100%"
                            : "#000 100%"
                    })`,
                    WebkitMaskImage: `linear-gradient(to right, ${
                        edges.left ? "transparent 0%, rgba(0,0,0,0.2) 14px, #000 64px" : "#000 0%"
                    }, ${
                        edges.right
                            ? "#000 calc(100% - 72px), rgba(0,0,0,0.25) calc(100% - 22px), transparent 100%"
                            : "#000 100%"
                    })`,
                }}
            >
                {categories.map((category) => {
                    const selected = activeCategory === category;
                    return (
                        <button
                            key={category}
                            type="button"
                            role="tab"
                            aria-selected={selected}
                            onClick={() => onChange(category)}
                            className={`snap-start shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-tight border transition-all duration-200 ${
                                selected
                                    ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.15)]"
                                    : "bg-white/5 border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/20"
                            }`}
                        >
                            {category}
                        </button>
                    );
                })}
            </div>

            <div
                aria-hidden
                className={`mt-2.5 h-[2px] overflow-hidden rounded-full bg-white/[0.06] transition-opacity duration-300 ${
                    progress.visible ? "opacity-100" : "opacity-0"
                }`}
            >
                <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400/20 via-emerald-300/80 to-teal-200/40 shadow-[0_0_12px_rgba(52,211,153,0.45)] transition-[margin,width] duration-150 ease-out"
                    style={{ width: `${progress.width}%`, marginLeft: `${progress.left}%` }}
                />
            </div>
        </div>
    );
}

function FeaturedStory({
    post,
    mounted,
    eyebrow,
    caption,
}: {
    post: BlogPost;
    mounted: boolean;
    eyebrow: string;
    caption: string;
}) {
    const href = `/blog/${resolvePostSlug(post)}`;
    const summary = storySummary(post);
    const [failedImageSrc, setFailedImageSrc] = useState<string | null>(null);
    const hasImage = Boolean(post.imageUrl?.trim()) && failedImageSrc !== post.imageUrl;

    return (
        <motion.div
            initial={mounted ? { opacity: 0, y: 18 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
        >
            <Link
                href={href}
                className={`group relative grid overflow-hidden rounded-[2rem] border border-white/10 bg-[#071018]/80 shadow-[0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl transition-all duration-500 hover:border-emerald-400/30 ${
                    hasImage
                        ? "lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.85fr)]"
                        : "lg:grid-cols-[minmax(0,1.4fr)_minmax(260px,0.7fr)]"
                }`}
            >
                <div className="relative flex flex-col justify-between p-6 sm:p-8 lg:p-10">
                    <div
                        aria-hidden
                        className="pointer-events-none absolute -left-16 top-0 h-48 w-48 rounded-full bg-emerald-400/10 blur-3xl"
                    />
                    <div className="relative">
                        <div className="mb-5 flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-200">
                                <Sparkles size={11} />
                                {eyebrow}
                            </span>
                            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                                {post.category}
                            </span>
                        </div>
                        <h2 className="max-w-3xl text-3xl font-bold tracking-tight text-white transition-colors duration-300 group-hover:text-emerald-100 sm:text-4xl lg:text-[2.7rem] lg:leading-[1.12]">
                            {post.title}
                        </h2>
                        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
                            {summary}
                        </p>
                    </div>
                    <div className="relative mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
                            <span className="flex items-center gap-1.5">
                                <Calendar size={13} /> {post.date}
                            </span>
                            <span className="flex items-center gap-1.5">
                                <Clock size={13} /> {post.readingTime}
                            </span>
                        </div>
                        <span className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-300">
                            Read the story
                            <ArrowUpRight
                                size={16}
                                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                        </span>
                    </div>
                </div>

                {hasImage ? (
                    <div className="relative order-first aspect-[16/9] w-full overflow-hidden border-b border-white/10 bg-[#040914] lg:order-last lg:aspect-auto lg:min-h-[340px] lg:border-b-0 lg:border-l">
                        <img
                            src={post.imageUrl}
                            alt={`${post.title} cover image`}
                            width={1280}
                            height={720}
                            fetchPriority="high"
                            loading="eager"
                            decoding="async"
                            onError={() => setFailedImageSrc(post.imageUrl ?? null)}
                            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03] lg:absolute lg:inset-0"
                        />
                        <div
                            aria-hidden
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071018]/60 via-transparent to-transparent"
                        />
                    </div>
                ) : (
                    <div className="relative hidden overflow-hidden border-l border-white/10 bg-[radial-gradient(circle_at_30%_20%,rgba(52,211,153,0.28),transparent_42%),linear-gradient(165deg,#083226_0%,#071018_58%,#041016_100%)] lg:block">
                        <div
                            aria-hidden
                            className="absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:28px_28px]"
                        />
                        <div className="relative flex h-full min-h-[340px] flex-col justify-between p-8">
                            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-emerald-200/70">{eyebrow}</p>
                            <div className="relative mx-auto w-full max-w-[11.5rem]">
                                <p className="absolute -left-2 -top-8 font-mono text-7xl font-semibold tracking-tight text-white/10">01</p>
                                <div className="rounded-2xl border border-white/10 bg-black/25 p-4 shadow-[0_18px_40px_rgba(0,0,0,0.35)] backdrop-blur-md">
                                    <div className="mb-3 flex items-center justify-between">
                                        <span className="h-2 w-10 rounded-full bg-emerald-300/40" />
                                        <BadgeCheck size={16} className="text-emerald-300" />
                                    </div>
                                    <div className="space-y-2">
                                        <div className="h-2 rounded-full bg-white/15" />
                                        <div className="h-2 w-4/5 rounded-full bg-white/10" />
                                        <div className="h-2 w-2/3 rounded-full bg-white/10" />
                                    </div>
                                    <div className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-emerald-200">
                                        Verified transfer
                                    </div>
                                </div>
                            </div>
                            <p className="max-w-[13rem] text-sm leading-relaxed text-emerald-100/70">
                                {caption}
                            </p>
                        </div>
                    </div>
                )}
            </Link>
        </motion.div>
    );
}

function StoryTile({
    post,
    index,
    size,
    mounted,
}: {
    post: BlogPost;
    index: number;
    size: StorySize;
    mounted: boolean;
}) {
    const href = `/blog/${resolvePostSlug(post)}`;
    const summary = storySummary(post);
    const number = String(index + 2).padStart(2, "0");
    const [failedImageSrc, setFailedImageSrc] = useState<string | null>(null);
    const hasImage = Boolean(post.imageUrl?.trim()) && failedImageSrc !== post.imageUrl;

    const spanClass =
        size === "large"
            ? "md:col-span-2 lg:col-span-2 lg:row-span-2 min-h-[280px] lg:min-h-[420px]"
            : size === "wide"
              ? "md:col-span-2 lg:col-span-2 min-h-[220px]"
              : "min-h-[240px]";

    return (
        <motion.div
            initial={mounted ? { opacity: 0, y: 16 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: mounted ? Math.min(index * 0.05, 0.28) : 0, ease: "easeOut" }}
            className={spanClass}
        >
            <Link
                href={href}
                className={`group relative flex h-full overflow-hidden rounded-[1.7rem] border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.02] shadow-[0_16px_50px_rgba(0,0,0,0.32)] backdrop-blur-2xl transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-400/25 hover:shadow-[0_20px_60px_rgba(16,185,129,0.12)] ${
                    size === "wide" ? "flex-col sm:flex-row" : "flex-col"
                }`}
            >
                <div
                    aria-hidden
                    className="absolute inset-y-0 left-0 w-[3px] origin-top scale-y-0 bg-gradient-to-b from-emerald-300 via-teal-300 to-transparent transition-transform duration-300 group-hover:scale-y-100"
                />
                {hasImage && size === "wide" ? (
                    <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden border-b border-white/10 bg-[#040914] sm:aspect-auto sm:w-64 sm:border-b-0 sm:border-r md:w-72">
                        <img
                            src={post.imageUrl}
                            alt={`${post.title} cover image`}
                            width={1200}
                            height={675}
                            loading="lazy"
                            decoding="async"
                            onError={() => setFailedImageSrc(post.imageUrl ?? null)}
                            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                        <div
                            aria-hidden
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071018]/45 via-transparent to-transparent"
                        />
                    </div>
                ) : hasImage ? (
                    <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden border-b border-white/10 bg-[#040914]">
                        <img
                            src={post.imageUrl}
                            alt={`${post.title} cover image`}
                            width={1200}
                            height={675}
                            loading="lazy"
                            decoding="async"
                            onError={() => setFailedImageSrc(post.imageUrl ?? null)}
                            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                        <div
                            aria-hidden
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071018]/45 via-transparent to-transparent"
                        />
                    </div>
                ) : size === "wide" ? (
                    <div className="flex items-end justify-between gap-4 border-b border-white/10 px-6 py-5 sm:w-44 sm:flex-col sm:items-start sm:justify-between sm:border-b-0 sm:border-r">
                        <span className="font-mono text-4xl font-semibold tracking-tight text-white/15 transition-colors group-hover:text-emerald-300/40">
                            {number}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300/90">{post.category}</span>
                    </div>
                ) : null}

                <div className={`relative flex flex-1 flex-col ${size === "large" ? "p-7 sm:p-8" : "justify-between p-6"}`}>
                    {size !== "wide" || hasImage ? (
                        <div className="mb-5 flex items-start justify-between gap-3">
                            <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300/90">
                                {post.category}
                            </span>
                            <span className="font-mono text-2xl font-semibold tracking-tight text-white/10 transition-colors group-hover:text-emerald-300/35">
                                {number}
                            </span>
                        </div>
                    ) : null}

                    <div>
                        <h2
                            className={`font-bold tracking-tight text-white transition-colors group-hover:text-emerald-100 ${
                                size === "large" ? "text-2xl sm:text-3xl leading-tight" : "text-xl leading-snug"
                            }`}
                        >
                            {post.title}
                        </h2>
                        <p
                            className={`mt-3 text-sm leading-relaxed text-slate-400 ${
                                size === "compact" ? "line-clamp-3" : "line-clamp-4"
                            }`}
                        >
                            {summary}
                        </p>
                    </div>

                    {size === "large" ? (
                        <ul className="mt-6 grid flex-1 content-start gap-2.5 sm:grid-cols-2">
                            {(post.highlights?.length ? post.highlights : [summary]).slice(0, 4).map((item) => (
                                <li
                                    key={item}
                                    className="rounded-2xl border border-white/8 bg-black/20 px-3.5 py-3 text-sm leading-relaxed text-slate-300"
                                >
                                    <span className="mb-1 block h-1 w-8 rounded-full bg-emerald-400/50" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    ) : null}

                    <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs font-medium text-slate-500">
                        <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1">
                                <Calendar size={12} /> {post.date}
                            </span>
                            <span className="hidden items-center gap-1 sm:flex">
                                <Clock size={12} /> {post.readingTime}
                            </span>
                        </div>
                        <ArrowUpRight
                            size={16}
                            className="text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-400"
                        />
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}

export default function BlogCollectionClient({ initialPosts }: BlogCollectionClientProps) {
    const [activeCategory, setActiveCategory] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const categories = useMemo(() => {
        const set = new Set(initialPosts.map((p) => p.category).filter(Boolean));
        return ["All", ...Array.from(set).sort()];
    }, [initialPosts]);

    const filteredPosts = initialPosts.filter((post) => {
        const haystack = `${post.title} ${post.description} ${post.excerpt || ""}`.toLowerCase();
        const matchesCategory = activeCategory === "All" || post.category === activeCategory;
        const matchesSearch = !searchQuery.trim() || haystack.includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const featuredPost = filteredPosts[0];
    const remainingPosts = filteredPosts.slice(1);

    return (
        <>
            <section className="max-w-7xl mx-auto px-6 mb-12 relative z-10">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-2xl shadow-[0_8px_40px_rgba(0,0,0,0.45)] px-4 py-4 sm:px-6 sm:py-5">
                    <div className="flex flex-col gap-4">
                        <div className="relative w-full md:max-w-md">
                            <input
                                type="text"
                                placeholder="Search articles or topics..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-2.5 pl-10 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-400/40 focus:ring-2 focus:ring-emerald-500/15 transition-all"
                            />
                            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                        </div>
                        <CategoryRail
                            categories={categories}
                            activeCategory={activeCategory}
                            onChange={setActiveCategory}
                        />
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
                    <div className="space-y-10">
                        <div className="flex items-end justify-between gap-4">
                            <div>
                                <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-emerald-300/80">
                                    {activeCategory === "All" && !searchQuery.trim() ? "Latest dispatch" : "Matching stories"}
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                    {filteredPosts.length} {filteredPosts.length === 1 ? "article" : "articles"}
                                </p>
                            </div>
                        </div>

                        {featuredPost ? (
                            <FeaturedStory
                                post={featuredPost}
                                mounted={mounted}
                                eyebrow={activeCategory === "All" && !searchQuery.trim() ? "Featured" : "Top match"}
                                caption={
                                    activeCategory === "All" && !searchQuery.trim()
                                        ? "The newest note from the Yegna Pay desk, ready to read."
                                        : "The lead story for this filter, ready to open."
                                }
                            />
                        ) : null}

                        {remainingPosts.length > 0 ? (
                            <div>
                                <div className="mb-5 flex items-center gap-3">
                                    <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-slate-500">More from the desk</p>
                                    <div className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
                                </div>
                                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:grid-flow-dense">
                                    {remainingPosts.map((post, index) => (
                                        <StoryTile
                                            key={`${post.id}-${resolvePostSlug(post)}-${index}`}
                                            post={post}
                                            index={index}
                                            size={storySize(index)}
                                            mounted={mounted}
                                        />
                                    ))}
                                </div>
                            </div>
                        ) : null}
                    </div>
                )}
            </main>
        </>
    );
}
