import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET() {
    return NextResponse.json(
        {
            ok: true,
            service: "yegna-pay-website",
            checkedAt: new Date().toISOString(),
            maintenance: false,
        },
        {
            status: 200,
            headers: { "Cache-Control": "no-store, must-revalidate" },
        }
    )
}
