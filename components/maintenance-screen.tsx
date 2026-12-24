import Image from "next/image";
import { BRAND_LOGO_SRC } from "@/lib/brand";

export default function MaintenanceScreen() {
    return (
        <main className="fixed inset-0 z-[9999] flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-[#060a10] text-[#f1f5f9]">
            <div
                className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-35"
                style={{ backgroundImage: "url('/assets/hero-laptop-workspace.jpg')" }}
            />
            <div className="pointer-events-none absolute inset-0 bg-[#060a10]/80" />
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        "radial-gradient(ellipse 70% 45% at 50% -10%, rgba(16, 185, 129, 0.18), transparent 55%), radial-gradient(ellipse 50% 40% at 90% 110%, rgba(16, 185, 129, 0.08), transparent)",
                }}
            />

            <div className="relative z-10 mx-auto w-full max-w-xl px-6 text-center">
                <Image
                    src={BRAND_LOGO_SRC}
                    alt="Yegna Pay"
                    width={72}
                    height={72}
                    className="mx-auto mb-8 h-[72px] w-[72px] object-contain drop-shadow-[0_0_32px_rgba(16,185,129,0.35)]"
                />
                <p className="mb-3 text-[11px] font-semibold tracking-[0.28em] text-[#34d399] uppercase">
                    Scheduled maintenance
                </p>
                <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">We&apos;ll be back soon</h1>
                <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
                    Yegna Pay is temporarily offline while we upgrade the platform. The website, merchant dashboard, and
                    payment APIs are paused for a short time.
                </p>
                <div className="mx-auto mt-8 max-w-md rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-md">
                    <p className="text-sm text-slate-400">
                        Thank you for your patience. This page will return to normal automatically when we are back
                        online.
                    </p>
                </div>
                <div className="mt-10 flex items-center justify-center gap-2">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#10b981]" />
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#10b981] [animation-delay:180ms]" />
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#10b981] [animation-delay:360ms]" />
                </div>
            </div>
        </main>
    );
}