// The saved backdrop as a ui-sdk preference: kept in localStorage and shown as `data-wallpaper` on
// <html>, so CSS paints the backdrop and centers the header tab from the first frame. The
// `Preferences` component's inline script sets the attribute before anything renders.
import { createLocalStorage, createPreference } from "@ui-sdk/core";
import { usePreference } from "@ui-sdk/solid/preferences";
import { findWallpaper, wallpapers } from "@/data/wallpapers";

const KEY = "favorite-wallpaper";
export const NO_WALLPAPER = "none";

export const wallpaperPreference = createPreference({
  values: [NO_WALLPAPER, ...wallpapers.map((wallpaper) => wallpaper.id)],
  defaultValue: NO_WALLPAPER,
  attribute: "data-wallpaper",
  global: true,
  storage: createLocalStorage(KEY),
});

/** The saved wallpaper, or undefined. The server's (none) until hydrated, then the saved one. */
export function useWallpaper() {
  const state = usePreference(wallpaperPreference);
  return () => findWallpaper(state().value);
}

export const saveWallpaper = (id: string) => wallpaperPreference.set(id);

/**
 * Earlier versions saved the value as JSON (`"sunset"`) or, in v3, as the hashed asset URL
 * (`/assets/sunset-1a2b.jpeg`). Runs inline before the preferences script and rewrites either
 * form to the plain id, so returning visitors keep their backdrop from the first paint.
 */
export const migrationScript = `try{var k=${JSON.stringify(KEY)},v=localStorage.getItem(k),ids=${JSON.stringify(
  wallpapers.map((wallpaper) => wallpaper.id),
)};if(v&&ids.indexOf(v)<0&&v!==${JSON.stringify(NO_WALLPAPER)}){var s=v.replace(/^"|"$/g,""),n=s.split("/").pop().replace(/\\.\\w+$/,""),f=ids.indexOf(s)>=0?s:ids.filter(function(i){return n.indexOf(i+"-")===0}).sort(function(a,b){return b.length-a.length})[0];f?localStorage.setItem(k,f):localStorage.removeItem(k)}}catch(e){}`;

/** Each wallpaper's image as `--wallpaper` under its attribute value. Server-rendered into <head>. */
export const wallpaperCss = wallpapers
  .map(
    (wallpaper) =>
      `:root[data-wallpaper="${wallpaper.id}"]{--wallpaper:url("${wallpaper.src}")}`,
  )
  .join("");
