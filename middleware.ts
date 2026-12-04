import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const MAINTENANCE_PATH = "/maintenance";

function backendOrigin(): string {
    const raw =
        process.env.NEXT_PUBLIC_BACKEND_URL ||
        process.env.BACKEND_URL ||
        process.env.BACKEND_INTERNAL_URL ||
        "http://localhost:4000";
    return raw.trim().replace(/\/+$/, "");
}

async function isMaintenanceActive(): Promise<boolean> {
    try {
        const response = await fetch(`${backendOrigin()}/api/config/public`, {
            cache: "no-store",
            headers: { Accept: "application/json" },
        });
        if (!response.ok) return false;
        const data = await response.json();
        return Boolean(data?.maintenance_mode?.enabled ?? data?.maintenance);
    } catch {
        return false;
    }
}

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    if (
        pathname.startsWith("/_next") ||
        pathname.startsWith("/assets") ||
        pathname === "/favicon.ico" ||
        pathname === MAINTENANCE_PATH
    ) {
        return NextResponse.next();
    }

    const maintenance = await isMaintenanceActive();
    if (!maintenance) {
        return NextResponse.next();
    }

    if (pathname.startsWith("/api/")) {
        return NextResponse.json(
            {
                success: false,
                maintenance: true,
                status: 503,
                message: "Yegna Pay is under maintenance. Please try again later.",
            },
            { status: 503 }
        );
    }

    const url = request.nextUrl.clone();
    url.pathname = MAINTENANCE_PATH;
    return NextResponse.rewrite(url);
}

export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};