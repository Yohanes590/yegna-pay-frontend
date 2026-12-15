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
            <div className="min-h-screen text-slate-300 font-sans antialiased selection:bg-emerald-500/25 relative overflow-hidden bg-[#030712]">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(16,185,129,0.18),transparent)] pointer-events-none" />
                <div className="absolute top-1/3 -left-32 w-96 h-96 rounded-full bg-teal-500/10 blur-[100px] pointer-events-none" />
                <div className="absolute bottom-0 right-0 w-[28rem] h-[28rem] rounded-full bg-emerald-600/10 blur-[120px] pointer-events-none" />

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