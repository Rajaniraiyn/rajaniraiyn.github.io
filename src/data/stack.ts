import type { BrandIcon } from "./icons";

export type Stack = {
  readonly name: string;
  readonly icon: BrandIcon;
  readonly description: string;
  /** 0 to 1. */
  readonly proficiency: number;
  readonly link?: string;
};

export const stack: readonly Stack[] = [
  {
    name: "TypeScript",
    icon: "typescript",
    description:
      "Main language for desktop shells, terminal renderers, SDKs, FFI layers, and reactive UI libraries.",
    proficiency: 0.99,
    link: "https://github.com/rajaniraiyn?tab=repositories&language=typescript",
  },
  {
    name: "Rust",
    icon: "rust",
    description:
      "Systems work: zero-copy SIMD parsers (jzon-rs), agent daemons without tokio, cross-OS CLIs, and AOT compilers.",
    proficiency: 0.95,
    link: "https://crates.io/users/Rajaniraiyn",
  },
  {
    name: "Electron & Chromium",
    icon: "electron",
    description:
      "Five years in Chromium, CEF, and custom Electron builds: Mojo IPC, native Objective-C++ gestures, differential auto-updaters.",
    proficiency: 0.96,
  },
  {
    name: "React",
    icon: "react",
    description:
      "React 19 concurrency, React Compiler rules, custom renderers, and tear-free signal subscriptions (react-alien-signals).",
    proficiency: 0.96,
  },
  {
    name: "Bun",
    icon: "bun",
    description:
      "Default JS toolchain and test runner, and a bun:ffi target for native code.",
    proficiency: 0.95,
  },
  {
    name: "Vite & Rolldown",
    icon: "vite",
    description:
      "Custom plugins, C-header FFI codegen with unplugin, Rolldown/OXC pipelines, and subpath resolution bugs.",
    proficiency: 0.95,
  },
  {
    name: "VS Code & Forks",
    icon: "vscode",
    description:
      "VS Code extensions and a full editor fork, both on a shared Rust/TS agent runtime.",
    proficiency: 0.95,
  },
  {
    name: "CSS & Motion",
    icon: "css",
    description:
      "Container queries, view transitions, sub-pixel layout, and 120fps spring animation without layout thrash.",
    proficiency: 0.95,
  },
  {
    name: "Tailwind CSS",
    icon: "tailwind",
    description:
      "Design tokens across web, desktop, and native shells, plus upstream @container query work in nsh.",
    proficiency: 0.95,
  },
  {
    name: "JavaScript (ESNext)",
    icon: "javascript",
    description:
      "Engine semantics down to Test262 edge cases, V8 heap profiling, and AOT compiling JS/TS through MLIR/LLVM (tsllvm).",
    proficiency: 0.96,
  },
  {
    name: "Node.js",
    icon: "nodejs",
    description:
      "CLI distribution, native addons, node:ffi and SEA packaging, and process handling across Windows and POSIX shells.",
    proficiency: 0.92,
  },
  {
    name: "Cloudflare Workers",
    icon: "workers",
    description:
      "Edge services on R2, SQLite-backed Durable Objects, Analytics Engine, and D1.",
    proficiency: 0.9,
  },
  {
    name: "SolidJS",
    icon: "solidjs",
    description:
      "My favorite reactive model. Built ai-sdk-solid, OXC transform experiments, and signal-driven terminal and desktop UIs.",
    proficiency: 0.88,
  },
  {
    name: "Tauri",
    icon: "tauri",
    description:
      "Small Rust-backed desktop apps and a merged core API change (tauri#9890).",
    proficiency: 0.88,
  },
  {
    name: "SQLite",
    icon: "sqlite",
    description:
      "Local-first storage, from libsql agent session stores to sharded Durable Object SQLite.",
    proficiency: 0.88,
  },
  {
    name: "Git & Jujutsu",
    icon: "git",
    description:
      "Parallel worktree setup (3.4x faster with submodules) and daily jj and git history rewrites.",
    proficiency: 0.9,
  },
  {
    name: "GitHub Actions",
    icon: "github-actions",
    description:
      "Multi-arch matrix builds (MSI, DEB, RPM, musl, Sparkle), signed differential updates, OIDC publishing, and benchmark PRs.",
    proficiency: 0.9,
  },
  {
    name: "Linux & OS APIs",
    icon: "linux",
    description:
      "AT-SPI/X11/Wayland automation, zbus/D-Bus, GTK focus internals, musl/glibc portability, and Raspberry Pi kernel-module cross-compilation.",
    proficiency: 0.86,
  },
  {
    name: "Svelte",
    icon: "svelte",
    description:
      "Author of svelte-sound (20K+ npm downloads, updated for Svelte 5) and some early desktop and browser UIs.",
    proficiency: 0.85,
  },
  {
    name: "Python",
    icon: "python",
    description:
      "FastAPI agent services, evaluation harnesses, embedding pipelines, and cross-language bindings.",
    proficiency: 0.84,
  },
  {
    name: "PostgreSQL & pgvector",
    icon: "supabase",
    description:
      "Moved 15,150 active Portal accounts to Supabase Postgres + pgvector with zero downtime.",
    proficiency: 0.84,
  },
  {
    name: "HTML & Accessibility",
    icon: "html",
    description:
      "Semantic DOM primitives, Base UI composition, and CDP cross-iframe accessibility-tree extraction.",
    proficiency: 0.95,
  },
  {
    name: "Next.js",
    icon: "nextjs",
    description:
      "Production web apps, Fumadocs documentation sites, and streaming RSC interfaces.",
    proficiency: 0.88,
  },
  {
    name: "Astro",
    icon: "astro",
    description: "Static sites and island pages that ship no JS by default.",
    proficiency: 0.86,
  },
  {
    name: "Rollup & tsdown",
    icon: "rollup",
    description: "Dual ESM/CJS and multi-runtime library builds.",
    proficiency: 0.85,
  },
  {
    name: "npm & Package Tooling",
    icon: "npm",
    description:
      "Shipping native binaries through npm wrappers, OIDC provenance publishing, and package-manager design in Rust.",
    proficiency: 0.92,
    link: "https://www.npmjs.com/~rajaniraiyn",
  },
  {
    name: "Docker & Isolation",
    icon: "docker",
    description:
      "Sandboxed agent execution, reproducible multi-arch Linux packaging, and eval runners.",
    proficiency: 0.82,
  },
  {
    name: "Redis",
    icon: "redis",
    description:
      "Resumable agent event streams, rate-limiting windows, and semantic caching.",
    proficiency: 0.8,
  },
  {
    name: "Sentry & Telemetry",
    icon: "sentry",
    description:
      "Crash ingestion, symbolicated native/Electron stack traces, and low-overhead client diagnostics.",
    proficiency: 0.82,
  },
  {
    name: "C++ & Objective-C++",
    icon: "cpp",
    description:
      "Chromium browser tree, Mojo IPC endpoints, CEF bridges, and native macOS trackpad gesture integration.",
    proficiency: 0.78,
  },
  {
    name: "C & LLVM/MLIR",
    icon: "c",
    description:
      "Flat C ABIs over Chromium content, tsllvm native runtime (1.9 MB C + MLIR/LLVM), and embedded MCU firmware.",
    proficiency: 0.76,
  },
  {
    name: "WebAssembly",
    icon: "wasm",
    description:
      "Rust-to-WASM modules and an experiment running WASM on Apple Silicon Metal compute shaders.",
    proficiency: 0.76,
  },
  {
    name: "Go",
    icon: "go",
    description:
      "Cross-platform Wails desktop apps (RTube) and lightweight CLI/network utilities.",
    proficiency: 0.72,
  },
  {
    name: "Figma & Design",
    icon: "figma",
    description:
      "Design tokens, component primitives, and interaction prototypes. I usually move to code once the proportions work.",
    proficiency: 0.7,
  },
  {
    name: "Three.js & Shaders",
    icon: "threejs",
    description:
      "Interactive 3D scenes and shaders, used when a page actually needs them.",
    proficiency: 0.6,
  },
];
