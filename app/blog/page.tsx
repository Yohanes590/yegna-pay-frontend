import { Metadata } from "next";
import NavigationBarRender from "@/components/landing-page/nav-bar";
import BlogCollectionClient from "./blog-collection-client";
import { fetchBlogPosts } from "@/lib/fetch-blog-posts";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
    title: "The Yegna Pay Blog | Developer-First Fintech Insights",
    description: "Deep dives into payment infrastructure, secure API architecture, and scalable fintech solutions engineered for modern development teams in Ethiopia.",
    alternates: {
        canonical: "https://yegnapay.com/blog",
    },
    openGraph: {
        title: "The Yegna Pay Blog | Fintech Infrastructure",
        description: "Deep dives into payment infrastructure, secure API architecture, and scalable fintech solutions.",
        url: "https://yegnapay.com/blog",
        siteName: "Yegna Pay",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "The Yegna Pay Blog | Fintech Infrastructure",
        description: "Deep dives into payment infrastructure and scalable fintech solutions.",
    },
};

export default async function BlogPage() {
    const posts = await fetchBlogPosts();
    return (
        <>
            <NavigationBarRender />
            <div className="min-h-screen text-slate-300 font-sans antialiased selection:bg-emerald-500/25 relative bg-[#030712]">
                <div
                    aria-hidden
                    className="pointer-events-none fixed inset-0 z-0 bg-cover bg-no-repeat"
                    style={{
                        backgroundImage: "url('/blog/cinematic-bg.webp')",
                        backgroundPosition: "center 68%",
                    }}
                />
                <div
                    aria-hidden
                    className="pointer-events-none fixed inset-0 z-0 bg-[linear-gradient(180deg,rgba(3,7,18,0.18)_0%,rgba(3,7,18,0.34)_42%,rgba(3,7,18,0.62)_100%)]"
                />
                <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_70%_45%_at_50%_0%,rgba(3,7,18,0.28),transparent_70%)]" />

                <header className="max-w-4xl mx-auto text-center pt-32 pb-12 px-6 relative z-10">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-xl text-xs font-medium text-emerald-300 mb-6">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" />
                        Published from admin
                    </div>
                    <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white mb-6">
                        Yegna Pay{" "}
                        <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-200 bg-clip-text text-transparent">
                            Blog
                        </span>
                    </h1>
                    <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
                        Product updates, verification guides, and infrastructure notes for teams building on Ethiopian bank transfers.
                    </p>
                </header>

                <BlogCollectionClient initialPosts={posts} />

                <footer className="border-t border-white/10 bg-black/20 backdrop-blur-md py-8 text-center text-xs font-medium text-slate-600 relative z-10">
                    <p>© 2026 Yegna Pay Inc.</p>
                </footer>
            </div>
        </>
    );
}