import { NextResponse } from "next/server";
import { getBackendUrl, getPublicBackendUrl } from "@/lib/backend-url";

export const dynamic = "force-dynamic";

const SAFE_KEY_RE = /^[a-zA-Z0-9._-]{1,180}$/;

export async function GET(
    _req: Request,
    context: { params: Promise<{ key: string }> }
) {
    const { key } = await context.params;
    const cleanKey = decodeURIComponent(key || "").trim();
    if (!SAFE_KEY_RE.test(cleanKey) || cleanKey.includes("..")) {
        return NextResponse.json(
            { success: false, message: "Invalid blog image key" },
            { status: 400 }
        );
    }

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
        const target = `${base.replace(/\/+$/, "")}/api/config/blog/image/${encodeURIComponent(cleanKey)}`;
        try {
            const upstream = await fetch(target, {
                method: "GET",
                cache: "no-store",
                signal: AbortSignal.timeout(15_000),
            });
            if (upstream.ok) {
                const buffer = await upstream.arrayBuffer();
                const headers: Record<string, string> = {
                    "Content-Type": upstream.headers.get("content-type") || "image/webp",
                    "Cache-Control":
                        upstream.headers.get("cache-control") ||
                        "public, max-age=31536000, immutable",
                };
                const etag = upstream.headers.get("etag");
                if (etag) headers["ETag"] = etag;
                return new NextResponse(buffer, { status: 200, headers });
            }
            lastStatus = upstream.status;
            if (upstream.status === 404) {
                return NextResponse.json(
                    { success: false, message: "Blog image not found" },
                    { status: 404, headers: { "Cache-Control": "no-store" } }
                );
            }
        } catch (error) {
            console.error("[api/blog/image] fetch failed", target, error);
        }
    }

    return NextResponse.json(
        { success: false, message: "Could not load blog image" },
        { status: lastStatus, headers: { "Cache-Control": "no-store" } }
    );
}
