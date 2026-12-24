import { NextResponse } from "next/server";
import { getBackendUrl, getPublicBackendUrl } from "@/lib/backend-url";

async function loadFrom(base: string) {
    const url = `${base.replace(/\/+$/, "")}/api/config/blog`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
        return { ok: false as const, status: res.status, url };
    }
    const data = (await res.json()) as { posts?: unknown[] };
    return { ok: true as const, data, url };
}

export async function GET() {
    const bases = new Set<string>();
    try {
        bases.add(getBackendUrl());
    } catch {
        /* env missing on this deployment */
    }
    bases.add(getPublicBackendUrl());
    bases.add("https://apiyegna.yonas.cloud");

    let lastStatus = 502;
    for (const base of bases) {
        try {
            const result = await loadFrom(base);
            if (result.ok) {
                return NextResponse.json(result.data, {
                    status: 200,
                    headers: { "Cache-Control": "no-store, must-revalidate" },
                });
            }
            lastStatus = result.status;
            console.error("[api/blog] upstream", result.status, result.url);
        } catch (error) {
            console.error("[api/blog] fetch failed", base, error);
        }
    }

    return NextResponse.json(
        { success: false, posts: [], message: "Could not load blog posts from the API." },
        { status: lastStatus, headers: { "Cache-Control": "no-store, must-revalidate" } }
    );
}