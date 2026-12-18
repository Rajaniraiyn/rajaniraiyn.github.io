import { Signature } from "@/components/signature";
import { cn } from "@/lib/utils";
import { Link, useSearch } from "@tanstack/react-router";
import { Gamepad2Icon, PaletteIcon } from "lucide-react";

export function Footer({ className, ...props }: Omit<React.ComponentProps<'footer'>, 'children'>) {
    const isGameActive = useSearch({ strict: false, select: (search) => search.game });

    return (
        <footer className={cn('max-w-3xl mx-auto p-3 pt-6 space-y-4 border-t border-border/40', className)} {...props}>
            <div className="flex flex-row flex-wrap items-center justify-between gap-4 px-2">
                <div className="flex items-center gap-3">
                    {!isGameActive && (
                        <Link
                            to="/"
                            search={{ game: true }}
                            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-2.5 py-1.5 rounded-md border border-border/60 hover:bg-accent/50"
                            aria-label="Play DOM Platformer"
                        >
                            <Gamepad2Icon className="size-3.5" />
                            <span>Play platformer</span>
                        </Link>
                    )}
                    <Link
                        to="/wall-of-papers"
                        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-2.5 py-1.5 rounded-md border border-border/60 hover:bg-accent/50"
                        aria-label="Backdrop Wallpapers"
                    >
                        <PaletteIcon className="size-3.5" />
                        <span>Backdrops</span>
                    </Link>
                </div>

                <p className="text-xs text-muted-foreground">
                    &copy; {new Date().getFullYear()} Rajaniraiyn Rajagiri
                </p>

                <Signature className="h-10 w-auto" />
            </div>
        </footer>
    );
}
