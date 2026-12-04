import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Under maintenance",
    robots: { index: false, follow: false },
};

export default function MaintenancePage() {
    return (
        <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#060a10] px-6 py-16 text-center text-[#f1f5f9]">
            <div
                className="pointer-events-none absolute inset-0 opacity-60"
                style={{
                    background:
                        "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(16, 185, 129, 0.15), transparent), radial-gradient(ellipse 60% 40% at 80% 100%, rgba(255, 106, 26, 0.08), transparent)",
                }}
            />
            <div className="relative z-10 mx-auto max-w-lg">
                <div className="mx-auto mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#10b981] to-[#047857] text-2xl font-bold text-white shadow-lg shadow-emerald-500/20">
                    YP
                </div>
                <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-[#10b981] uppercase">Scheduled maintenance</p>
                <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">We&apos;ll be back soon</h1>
                <p className="mt-4 text-base leading-relaxed text-slate-400">
                    Yegna Pay is temporarily offline while we improve the platform. Merchant dashboards, APIs, and
                    verification are paused for a short time.
                </p>
                <p className="mt-8 text-sm text-slate-500">
                    Thank you for your patience. If you need urgent help, contact your Yegna Pay account team.
                </p>
                <div className="mt-10 flex justify-center gap-2">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#10b981]" />
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#10b981] [animation-delay:150ms]" />
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#10b981] [animation-delay:300ms]" />
                </div>
            </div>
        </main>
    );
}