const files = import.meta.glob<string>("../assets/wallpapers/*.avif", {
  eager: true,
  query: "?no-inline",
  import: "default",
});

export type Wallpaper = {
  readonly id: string;
  readonly src: string;
  readonly width: number;
  readonly height: number;
};

const ORIENTATION = {
  landscape: [768, 512],
  portrait: [512, 768],
  square: [512, 512],
} as const;

// Gallery order, as in v3.
const entries = [
  ["coastal-cliffs-landscape", "landscape"],
  ["city-lights-portrait", "portrait"],
  ["forest-greenery-landscape", "landscape"],
  ["forest-path-landscape", "landscape"],
  ["forest-trail-portrait", "portrait"],
  ["game-tower", "square"],
  ["mountain-peak-portrait", "portrait"],
  ["mountain-valley-landscape", "landscape"],
  ["nature", "square"],
  ["night-city-portrait", "portrait"],
  ["night-cityscape-landscape", "landscape"],
  ["night-forest-portrait", "portrait"],
  ["night-mountain-landscape", "landscape"],
  ["ocean-waves-landscape", "landscape"],
  ["sunset-hills-landscape", "landscape"],
  ["sunset", "square"],
  ["urban-skyscrapers-portrait", "portrait"],
  ["waterfall-portrait", "portrait"],
  ["winter-landscape-portrait", "portrait"],
] as const satisfies readonly (readonly [string, keyof typeof ORIENTATION])[];

export const wallpapers: readonly Wallpaper[] = entries.map(([id, shape]) => ({
  id,
  src: files[`../assets/wallpapers/${id}.avif`]!,
  width: ORIENTATION[shape][0],
  height: ORIENTATION[shape][1],
}));

/** The game's summit reward. */
export const SUMMIT_WALLPAPER_ID = "game-tower";

/**
 * The saved wallpaper by id. v3 stored the hashed asset URL (`/assets/sunset-1a2b.jpeg`),
 * so an old value still resolves by its file name.
 */
export const findWallpaper = (saved: string | null | undefined) =>
  saved
    ? wallpapers.find(
        (wallpaper) =>
          wallpaper.id === saved ||
          new RegExp(`/${wallpaper.id}-[\\w-]+\\.\\w+$`).test(saved),
      )
    : undefined;
