import { cn } from "@site/cn";
import { useNavigate, useSearchParams } from "@solidjs/router";
import { For } from "solid-js";
import { PillLink } from "@/components/atoms/pill-link";
import { WallpaperViewer } from "@/components/molecules/wallpaper-viewer";
import { wallpapers } from "@/data/wallpapers";
import { createHydrated } from "@/lib/hydrated";
import { saveWallpaper, useWallpaper } from "@/lib/wallpaper";
import { paths } from "@/router";

export const route = {
  info: {
    title: "Backdrops",
    description:
      "Pixel-art wallpapers to download or set as this site's backdrop.",
  },
};

export default function WallOfPapers() {
  const navigate = useNavigate();
  const [search, setSearch] = useSearchParams<{ i?: string }>();
  const saved = useWallpaper();

  const hydrated = createHydrated();
  const index = () => {
    if (!hydrated()) return undefined;
    const value = Number(search.i);
    return Number.isInteger(value) && value >= 0 && value < wallpapers.length
      ? value
      : undefined;
  };
  const open = (next: number | undefined) =>
    setSearch(
      { i: next === undefined ? undefined : String(next) },
      { scroll: false },
    );

  return (
    <main class="@container space-y-6 px-2">
      <div class="space-y-4">
        <PillLink href={paths()} icon="arrow-left">
          Home
        </PillLink>
        <div class="space-y-1">
          <h1 class="font-pixel text-3xl font-bold uppercase">Backdrops</h1>
          <p class="text-sm text-muted-foreground">
            Pick one with the heart and it becomes this site’s backdrop.
          </p>
        </div>
      </div>
      {/* A masonry grid in reading order: rows a sixth of a column wide, and each wallpaper spans
          as many as its shape needs. Unlike CSS columns, the first row holds the first images,
          so those are the ones that load eagerly. */}
      <ul class="grid grid-flow-row-dense grid-cols-1 gap-3 [--cols:1] [grid-auto-rows:calc((100cqi-(var(--cols)-1)*0.75rem)/var(--cols)/6-0.625rem)] @md:grid-cols-2 @md:[--cols:2] @2xl:grid-cols-3 @2xl:[--cols:3]">
        <For each={wallpapers}>
          {(wallpaper, position) => (
            <li
              class={cn(
                wallpaper.height > wallpaper.width && "row-span-9",
                wallpaper.height === wallpaper.width && "row-span-6",
                wallpaper.height < wallpaper.width && "row-span-4",
              )}
            >
              <button
                type="button"
                aria-label={`View ${wallpaper.id.replaceAll("-", " ")}`}
                onClick={() => open(position())}
                class="group relative block size-full cursor-zoom-in overflow-hidden rounded-2xl corner-squircle"
              >
                <img
                  src={wallpaper.src}
                  width={wallpaper.width}
                  height={wallpaper.height}
                  alt=""
                  loading={position() < 6 ? "eager" : "lazy"}
                  fetchpriority={position() === 0 ? "high" : "auto"}
                  decoding="async"
                  class="size-full object-cover transition-[scale,filter] duration-300 [image-rendering:pixelated] group-hover:scale-[1.03] group-hover:brightness-75"
                  style={{
                    "view-transition-name": `wallpaper-${wallpaper.id}`,
                  }}
                />
                <span
                  aria-hidden="true"
                  class="absolute inset-0 grid place-items-center text-sm font-medium text-scrim-foreground opacity-0 transition-opacity group-hover:opacity-100"
                >
                  View Full
                </span>
                {saved()?.id === wallpaper.id && (
                  <span class="absolute top-2 right-2 rounded-full bg-scrim px-2 py-0.5 text-[0.625rem] text-scrim-foreground">
                    Backdrop
                  </span>
                )}
              </button>
            </li>
          )}
        </For>
      </ul>
      <WallpaperViewer
        wallpaper={index() === undefined ? undefined : wallpapers[index()!]}
        position={`${(index() ?? 0) + 1} / ${wallpapers.length}`}
        saved={saved()?.id === wallpapers[index() ?? -1]?.id}
        onStep={(by) =>
          open(((index() ?? 0) + by + wallpapers.length) % wallpapers.length)
        }
        onClose={() => open(undefined)}
        onSave={() => {
          const wallpaper = wallpapers[index() ?? -1];
          if (!wallpaper) return;
          saveWallpaper(wallpaper.id);
          navigate(paths());
        }}
      />
    </main>
  );
}
