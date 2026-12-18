// Brand logos as static SVG files: cacheable, lazy-loadable `<img>`s instead of inline JS markup.
const files = import.meta.glob<string>("../assets/icons/*.svg", {
  eager: true,
  query: "?no-inline",
  import: "default",
});

export type BrandIcon =
  | "astro"
  | "bun"
  | "c"
  | "cpp"
  | "css"
  | "dev-to"
  | "docker"
  | "electron"
  | "figma"
  | "git"
  | "github"
  | "github-actions"
  | "go"
  | "html"
  | "javascript"
  | "linkedin"
  | "linux"
  | "nextjs"
  | "nodejs"
  | "npm"
  | "python"
  | "react"
  | "redis"
  | "rollup"
  | "rust"
  | "sentry"
  | "solidjs"
  | "sqlite"
  | "supabase"
  | "svelte"
  | "tailwind"
  | "tauri"
  | "threejs"
  | "typescript"
  | "vite"
  | "vscode"
  | "wasm"
  | "workers";

export const brandIcon = (name: BrandIcon) =>
  files[`../assets/icons/${name}.svg`]!;
