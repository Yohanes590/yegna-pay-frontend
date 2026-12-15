"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Newspaper } from "lucide-react";
import AgentDownloadButton from "@/components/agent-download-button";

export default function HeroSectionRender() {
    return (
        <section className="relative w-full min-h-[600px] sm:min-h-[660px] lg:min-h-[760px] flex items-center pt-28 pb-20 sm:pt-32 sm:pb-24 lg:pt-36 lg:pb-28 bg-slate-50 dark:bg-[#070b10] text-slate-900 dark:text-[#f1f5f9] border-b border-slate-200 dark:border-white/[0.07] overflow-hidden">
            {/* Full-bleed Cinematic Background Image */}
            <Image
                src="/assets/hero-laptop-workspace.jpg"
                alt="Yegna Pay fintech workspace"
                fill
                priority
                sizes="100vw"
                className="object-cover object-[68%_center] sm:object-[60%_center] lg:object-center select-none pointer-events-none"
            />

            {/* Directional Readability Overlays (Light & Dark) */}
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-white/92 via-white/84 to-white/94 lg:bg-gradient-to-r lg:from-white/96 lg:via-white/82 lg:to-white/25 dark:from-[#070b10]/70 dark:via-[#070b10]/65 dark:to-[#070b10]/90 lg:dark:bg-gradient-to-r lg:dark:from-[#070b10]/92 lg:dark:via-[#070b10]/68 lg:dark:to-[#070b10]/20 pointer-events-none"
            />
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-white/40 dark:from-[#070b10] dark:via-transparent dark:to-[#070b10]/45 pointer-events-none"
            />

            {/* Hero Content */}
            <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8">
                <div className="max-w-2xl space-y-6 sm:space-y-7">
                    <h1 className="font-sans font-extrabold text-4xl sm:text-5xl lg:text-[56px] tracking-[-0.03em] text-slate-950 dark:text-white leading-[1.08]">
                        Verify Ethiopian bank transfers in one API call.
                    </h1>

                    <p className="text-base sm:text-lg text-slate-700 dark:text-[#cbd5e1] leading-relaxed max-w-xl">
                        Confirm customer payments across Commercial Bank of Ethiopia, Awash Bank, and Bank of Abyssinia
                        using either a bank transaction link or an uploaded QR receipt image—with built-in amount
                        matching and duplicate replay protection.
                    </p>

                    <div className="flex flex-col gap-3 pt-2 max-w-xl">
                        <Link
                            href="/sign-up"
                            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 h-12 px-8 rounded-xl bg-[#059669] hover:bg-[#047857] dark:hover:bg-[#10b981] text-white font-semibold text-sm transition-colors shadow-lg shadow-emerald-600/25"
                        >
                            <span>Get Started</span>
                            <ArrowRight size={16} />
                        </Link>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <Link
                                href="/documentation"
                                className="inline-flex flex-1 min-w-[9.5rem] items-center justify-center gap-2 h-11 px-4 rounded-xl border border-slate-300/90 dark:border-white/15 bg-white/75 dark:bg-white/[0.07] backdrop-blur-md text-slate-900 dark:text-slate-100 font-medium text-sm shadow-sm hover:bg-white dark:hover:bg-white/[0.11] transition-colors"
                            >
                                <BookOpen size={16} className="text-[#059669] dark:text-[#34d399] shrink-0" />
                                <span className="whitespace-nowrap">API docs</span>
                            </Link>

                            <Link
                                href="/blog"
                                className="inline-flex flex-1 min-w-[9.5rem] items-center justify-center gap-2 h-11 px-4 rounded-xl border border-slate-300/90 dark:border-white/15 bg-white/75 dark:bg-white/[0.07] backdrop-blur-md text-slate-900 dark:text-slate-100 font-medium text-sm shadow-sm hover:bg-white dark:hover:bg-white/[0.11] transition-colors"
                            >
                                <Newspaper size={16} className="text-[#059669] dark:text-[#34d399] shrink-0" />
                                <span className="whitespace-nowrap">Read blog</span>
                            </Link>

                            <AgentDownloadButton
                                className="flex-1 min-w-[9.5rem] h-11 px-4 rounded-xl border-slate-300/90 dark:border-white/15 bg-white/75 dark:bg-white/[0.07] backdrop-blur-md font-medium shadow-sm hover:bg-white dark:hover:bg-white/[0.11]"
                                label="Agent download"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
