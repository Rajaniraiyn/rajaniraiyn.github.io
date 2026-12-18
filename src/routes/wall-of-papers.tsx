import { useNavigate, useSearchParams } from "@solidjs/router";
import { For } from "solid-js";
import { PillLink } from "@/components/atoms/pill-link";
import { WallpaperViewer } from "@/components/molecules/wallpaper-viewer";
import { findWallpaper, wallpapers } from "@/data/wallpapers";
import { createHydrated } from "@/lib/hydrated";
import { createStored, FAVORITE_WALLPAPER_KEY } from "@/lib/stored";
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
  const [saved, save] = createStored<string | null>(
    FAVORITE_WALLPAPER_KEY,
    null,
  );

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
      <div class="flex flex-wrap items-end justify-between gap-3 px-2">
        <div class="space-y-1">
          <h2 class="font-pixel text-2xl font-bold uppercase">Backdrops</h2>
          <p class="text-xs text-muted-foreground">
            Pick one with the heart and it becomes this site’s backdrop.
          </p>
        </div>
        <PillLink href={paths()} icon="arrow-left">
          Home
        </PillLink>
      </div>
      <ul class="columns-1 gap-3 px-2 @md:columns-2 @2xl:columns-3">
        <For each={wallpapers}>
          {(wallpaper, position) => (
            <li class="mb-3 break-inside-avoid">
              <button
                type="button"
                aria-label={`View ${wallpaper.id.replaceAll("-", " ")}`}
                onClick={() => open(position())}
                class="group relative block w-full cursor-zoom-in overflow-hidden rounded-2xl corner-squircle"
              >
                <img
                  src={wallpaper.src}
                  width={wallpaper.width}
                  height={wallpaper.height}
                  alt=""
                  loading={position() < 3 ? "eager" : "lazy"}
                  fetchpriority={position() === 0 ? "high" : "auto"}
                  decoding="async"
                  class="w-full transition-[scale,filter] duration-300 [image-rendering:pixelated] group-hover:scale-[1.03] group-hover:brightness-75"
                  style={{
                    "view-transition-name": `wallpaper-${wallpaper.id}`,
                  }}
                />
                <span
                  aria-hidden="true"
                  class="absolute inset-0 grid place-items-center text-sm font-medium text-white opacity-0 transition-opacity group-hover:opacity-100"
                >
                  View Full
                </span>
                {findWallpaper(saved())?.id === wallpaper.id && (
                  <span class="absolute top-2 right-2 rounded-full bg-black/60 px-2 py-0.5 text-[0.625rem] text-white">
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
        saved={findWallpaper(saved())?.id === wallpapers[index() ?? -1]?.id}
        onStep={(by) =>
          open(((index() ?? 0) + by + wallpapers.length) % wallpapers.length)
        }
        onClose={() => open(undefined)}
        onSave={() => {
          const wallpaper = wallpapers[index() ?? -1];
          if (!wallpaper) return;
          save(wallpaper.id);
          navigate(paths());
        }}
      />
    </main>
  );
}
