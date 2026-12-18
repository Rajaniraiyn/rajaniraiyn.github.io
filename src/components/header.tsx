import { HyperText } from "@/components/ui/hyper-text";
import { useFavoriteWallpaper } from "@/data/wallpapers";
import { cn } from "@/lib/utils";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { useId, useState } from "react";

const NAME_VARIANTS = ["Rajaniraiyn", "Raj", "Rajagiri"] as const;

function CornerCutout({ className }: { className?: string }) {
    const clipId = useId();
    return (
        <svg
            className={cn('size-7', className)}
            viewBox="0 0 30 30"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
        >
            <g clipPath={`url(#${clipId})`}>
                <path d="M30 0H0V30C0 13.431 13.431 0 30 0Z" className='fill-background' />
            </g>
            <defs>
                <clipPath id={clipId}>
                    <rect width="30" height="30" fill="white" />
                </clipPath>
            </defs>
        </svg>
    );
}

export function Header({ className, ...props }: React.ComponentProps<'header'>) {
    const [savedWallpaper] = useFavoriteWallpaper();
    const isWallpaperSaved = !!savedWallpaper;
    const navigate = useNavigate();

    return (
        <header
            className={cn("cursor-pointer select-none", className)}
            onClick={() => navigate({ to: '/' })}
            {...props}
        >
            <div className='w-full h-1 bg-background' />
            <div className="max-w-3xl mx-auto">
                <div className={cn('flex flex-row', { 'justify-center-safe': isWallpaperSaved })}>
                    {isWallpaperSaved && <CornerCutout className="rotate-z-90" />}
                    <Name className={cn('bg-background py-3 pl-2 pr-4 rounded-br-4xl', { 'px-4 rounded-bl-4xl': isWallpaperSaved })} />
                    <CornerCutout />
                </div>
                {!isWallpaperSaved && <CornerCutout />}
            </div>
        </header>
    );
}

function Name({ className }: { className: string }) {
    const [variantIndex, setVariantIndex] = useState(0);
    const location = useLocation();
    const isHome = location.pathname === "/";

    return (
        <h1
            className={className}
            onClick={(e) => {
                if (isHome) {
                    e.stopPropagation();
                    getSelection()?.removeAllRanges();
                    setVariantIndex((prev) => (prev + 1) % NAME_VARIANTS.length);
                }
            }}
            title={isHome ? "Click to cycle Rajaniraiyn / Raj / Rajagiri" : "Back to home"}
        >
            <HyperText
                as='div'
                className='text-3xl font-extrabold font-departure-mono uppercase leading-none'
            >
                {NAME_VARIANTS[variantIndex]}
            </HyperText>
        </h1>
    );
}
