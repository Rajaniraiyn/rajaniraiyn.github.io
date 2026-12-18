import type { BrandIcon } from "./icons";

export type Stack = {
  readonly name: string;
  readonly icon: BrandIcon;
  /** One short line for the tooltip. */
  readonly description: string;
  readonly link?: string;
};

export const stack: readonly Stack[] = [
  {
    name: "TypeScript",
    icon: "typescript",
    description: "What I write most days, from desktop shells to SDKs.",
    link: "https://github.com/rajaniraiyn?tab=repositories&language=typescript",
  },
  {
    name: "Rust",
    icon: "rust",
    description: "SIMD parsers, agent daemons and CLIs that need to be fast.",
    link: "https://crates.io/users/Rajaniraiyn",
  },
  {
    name: "Electron & Chromium",
    icon: "electron",
    description: "Five years inside Chromium, CEF and custom Electron builds.",
  },
  {
    name: "React",
    icon: "react",
    description:
      "Custom renderers and signals that don’t tear (react-alien-signals).",
  },
  {
    name: "Bun",
    icon: "bun",
    description: "My default runtime, bundler and test runner.",
  },
  {
    name: "Vite & Rolldown",
    icon: "vite",
    description: "I write plugins for it and sometimes fix it.",
  },
  {
    name: "VS Code & Forks",
    icon: "vscode",
    description: "Extensions, and a whole editor fork.",
  },
  {
    name: "CSS & Motion",
    icon: "css",
    description: "Container queries, view transitions and smooth springs.",
  },
  {
    name: "Tailwind CSS",
    icon: "tailwind",
    description: "Shared design tokens across web, desktop and native.",
  },
  {
    name: "JavaScript (ESNext)",
    icon: "javascript",
    description:
      "Down to Test262 edge cases, and compiled to native in tsllvm.",
  },
  {
    name: "Node.js",
    icon: "nodejs",
    description: "CLIs, native addons and single-file executables.",
  },
  {
    name: "Cloudflare Workers",
    icon: "workers",
    description: "Edge services on R2, Durable Objects and D1.",
  },
  {
    name: "SolidJS",
    icon: "solidjs",
    description: "My favourite reactive model. This site runs on it.",
  },
  {
    name: "Tauri",
    icon: "tauri",
    description: "Small Rust desktop apps, plus a merged core API change.",
  },
  {
    name: "SQLite",
    icon: "sqlite",
    description: "Local-first storage for agents and apps.",
  },
  {
    name: "Git & Jujutsu",
    icon: "git",
    description: "I rewrite history daily, mostly with jj.",
  },
  {
    name: "GitHub Actions",
    icon: "github-actions",
    description: "Multi-platform release pipelines with signed updates.",
  },
  {
    name: "Linux & OS APIs",
    icon: "linux",
    description: "Wayland, D-Bus and GTK internals for desktop automation.",
  },
  {
    name: "Svelte",
    icon: "svelte",
    description: "I wrote svelte-sound (20K+ downloads).",
  },
  {
    name: "Python",
    icon: "python",
    description: "Agent services and eval harnesses.",
  },
  {
    name: "PostgreSQL & pgvector",
    icon: "supabase",
    description: "Moved 15,150 accounts to Postgres with zero downtime.",
  },
  {
    name: "HTML & Accessibility",
    icon: "html",
    description: "Semantic markup first, and accessibility trees for agents.",
  },
  {
    name: "Next.js",
    icon: "nextjs",
    description: "Production web apps and docs sites.",
  },
  {
    name: "Astro",
    icon: "astro",
    description: "Static sites that ship no JS by default.",
  },
  {
    name: "Rollup & tsdown",
    icon: "rollup",
    description: "Library builds that work in every runtime.",
  },
  {
    name: "npm & Package Tooling",
    icon: "npm",
    description: "Shipping native binaries through npm, with provenance.",
    link: "https://www.npmjs.com/~rajaniraiyn",
  },
  {
    name: "Docker & Isolation",
    icon: "docker",
    description: "Sandboxes for agents and reproducible builds.",
  },
  {
    name: "Redis",
    icon: "redis",
    description: "Resumable event streams and caching.",
  },
  {
    name: "Sentry & Telemetry",
    icon: "sentry",
    description: "Readable native crash reports, low overhead.",
  },
  {
    name: "C++ & Objective-C++",
    icon: "cpp",
    description: "Chromium, Mojo IPC and native macOS gestures.",
  },
  {
    name: "C & LLVM/MLIR",
    icon: "c",
    description: "C ABIs, a native JS runtime and some firmware.",
  },
  {
    name: "WebAssembly",
    icon: "wasm",
    description: "Rust to WASM, and one experiment on Metal GPUs.",
  },
  {
    name: "Go",
    icon: "go",
    description: "Wails desktop apps and small network tools.",
  },
  {
    name: "Figma & Design",
    icon: "figma",
    description: "Where I find the proportions before moving to code.",
  },
  {
    name: "Three.js & Shaders",
    icon: "threejs",
    description: "3D scenes, when a page actually needs one.",
  },
];
