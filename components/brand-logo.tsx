import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { BRAND_LOGO_SRC } from "@/lib/brand";

type BrandLogoProps = {
    size?: number;
    showWordmark?: boolean;
    href?: string | null;
    className?: string;
    imageClassName?: string;
    wordmarkClassName?: string;
};

export default function BrandLogo({
    size = 32,
    showWordmark = true,
    href = "/",
    className,
    imageClassName,
    wordmarkClassName,
}: BrandLogoProps) {
    const mark = (
        <Image
            src={BRAND_LOGO_SRC}
            alt="Yegna Pay"
            width={size}
            height={size}
            className={cn("object-contain shrink-0", imageClassName)}
            priority={size >= 40}
        />
    );

    const body = (
        <span className={cn("inline-flex items-center gap-2.5", className)}>
            {mark}
            {showWordmark ? (
                <span
                    className={cn(
                        "font-sans font-bold text-base tracking-tight text-slate-900 dark:text-white",
                        wordmarkClassName
                    )}
                >
                    Yegna<span className="text-[#059669] dark:text-[#34d399]">Pay</span>
                </span>
            ) : null}
        </span>
    );

    if (href) {
        return (
            <Link href={href} className="inline-flex shrink-0">
                {body}
            </Link>
        );
    }

    return body;
}