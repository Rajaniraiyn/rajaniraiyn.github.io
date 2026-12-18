import type { ReactNode } from "react"

export type Project = {
    name: string
    github: string
    website: string
    badge?: string
    startDate: string
    endDate: string
    description: ReactNode
    details: ReactNode[]
}

export type Exploration = {
    name: string
    tag: string
    href: string
    summary: string
}

export type UpstreamContribution = {
    project: string
    scope: string
    href: string
    detail: string
}

export const projects: Project[] = [
    {
        name: "CefSwift",
        github: "https://github.com/Rajaniraiyn/CefSwift",
        website: "https://rajaniraiyn.dev/CefSwift/",
        badge: "Swift 6 · CEF 158",
        startDate: "2026-06-01",
        endDate: "Present",
        description: "Swift and SwiftUI bindings onto official prebuilt Chromium Embedded Framework: full Chrome tabs, extensions, and profiles without building Chromium.",
        details: [
            "Exposes Chromium's own tab model, Web Store extensions, chrome:// pages, bookmarks, passkeys, and omnibox suggestions as native Swift types under custom SwiftUI chrome.",
            "Decodes H.264, HEVC, and AAC through macOS VideoToolbox inside a sandboxed helper process; supports windowed, offscreen Metal/IOSurface, and headless modes.",
            "Measured against Chrome 158 on M2 across identical 16-tab workloads: 842 MiB vs. 1,096 MiB RSS (282 MiB vs. 921 MiB with background tab discard) and 0.53% vs. 1.29% idle CPU.",
            "Ships one-command SwiftPM app bundling, code signing, automated twice-weekly CEF version bumps, and coding-agent skills.",
        ],
    },
    {
        name: "jzon-rs",
        github: "https://github.com/Rajaniraiyn/jzon-rs",
        website: "https://crates.io/crates/jzon-rs",
        badge: "Rust · SIMD · 122★",
        startDate: "2026-06-01",
        endDate: "Present",
        description: "Zero-copy Rust JSON parser and serializer using compile-time monomorphized proc-macros and hand-written ARM64 NEON / x86_64 AVX2 SIMD kernels.",
        details: [
            "Generates per-struct typed state machines at compile time: matching ≤8-byte keys in a single u64 CPU instruction with O(1) next-field prediction and zero intermediate Value allocations.",
            "Borrows unescaped &'de str slices directly from input bytes and pairs fast_float2 parsing with ryu / Schubfach-yy float formatting.",
            "Reaches up to 57.70 GiB/s serialization and 3.9× serde_json / 2.4× sonic-rs on real-world benchmarks across Apple Silicon, Linux Graviton, and Windows AVX2.",
            "Ships four crates on crates.io, including jzon-rs-compat as a one-line [patch.crates-io] zero-code drop-in for serde_json across an entire dependency tree.",
        ],
    },
    {
        name: "unffi",
        github: "https://github.com/Rajaniraiyn/unffi",
        website: "https://www.npmjs.com/package/unffi",
        badge: "Bun · Deno · Node FFI",
        startDate: "2026-06-01",
        endDate: "Present",
        description: "Zero-branch cross-runtime native FFI across Bun (bun:ffi), Deno (Deno.dlopen), and Node.js (node:ffi / koffi fallback) from one schema.",
        details: [
            "Resolves each runtime's native dlopen adapter through package export conditions with full TypeScript parameter inference and Explicit Resource Management (using / await using).",
            "Includes an unplugin/Vite C-header code generator plus pre-typed bindings for CoreFoundation, libc, and Windows kernel32.",
        ],
    },
    {
        name: "React Alien Signals",
        github: "https://github.com/Rajaniraiyn/react-alien-signals",
        website: "https://www.npmjs.com/package/react-alien-signals",
        badge: "React 19 · 71★ · 12K+ dl",
        startDate: "2024-12-01",
        endDate: "Present",
        description: "Concurrency-safe React 19 hooks over Alien Signals: verified against React Compiler in CI without tearing or SSR effect leaks.",
        details: [
            "Provides fine-grained useSignalSelector, useDeferredSignalValue, commit-gated useSignalScope, and explicit insertion/layout/passive phase signal effects.",
            "Collapses intermediate computed and effect graph propagation via batch(), outperforming React's render-only automatic batching.",
        ],
    },
    {
        name: "caffeinate",
        github: "https://github.com/Rajaniraiyn/caffeinate",
        website: "https://github.com/Rajaniraiyn/caffeinate/releases",
        badge: "Rust · Win/Mac/Linux",
        startDate: "2026-11-01",
        endDate: "Present",
        description: "Cross-platform power-inhibition CLI and library in Rust: bringing macOS caffeinate flag ergonomics natively to Windows, Linux (zbus/D-Bus), and macOS (objc2).",
        details: [
            "Ships 14 release artifacts per tag with SHA-256 manifests: Windows x64/ARM64 MSI & portable builds, Linux glibc/musl archives, DEB and RPM packages, and macOS binaries.",
        ],
    },
    {
        name: "svelte-sound",
        github: "https://github.com/Rajaniraiyn/svelte-sound",
        website: "https://www.npmjs.com/package/svelte-sound",
        badge: "Svelte 5 · 64★ · 20K+ dl",
        startDate: "2022-11-01",
        endDate: "Present",
        description: "DOM sound-interaction primitives for Svelte: rebuilt for Svelte 5 and OIDC trusted npm publishing.",
        details: [
            "Dynamically loads Howler core on demand for SSR/partial-hydration safety while keeping micro-interaction audio declarative.",
        ],
    },
    {
        name: "AI SDK Solid",
        github: "https://github.com/Rajaniraiyn/ai-sdk-solid",
        website: "https://www.npmjs.com/package/ai-sdk-solid",
        badge: "SolidJS · Streaming",
        startDate: "2025-09-01",
        endDate: "2025-10-01",
        description: "Fine-grained SolidJS reactive bindings and streaming chat/completion primitives for the Vercel AI SDK.",
        details: [
            "Bridges streaming token updates and tool-call states directly into Solid signals without VDOM diffing overhead.",
        ],
    },
    {
        name: "Windows 11 in the Browser",
        github: "https://github.com/Rajaniraiyn/windows11",
        website: "https://rajaniraiyn.dev/windows11/",
        badge: "Vanilla Web · 109★ · 52 forks",
        startDate: "2021-07-01",
        endDate: "2023-05-01",
        description: "Zero-framework recreation of the Windows 11 desktop shell, window manager, Action Center, and apps as an installable PWA.",
        details: [
            "Built early in my web journey with pure HTML, CSS, and JavaScript: implementing boot/login flows, taskbar, Start menu, Run dialog, touch keyboard, and embedded Edge/VS Code/Calculator surfaces.",
        ],
    },
    {
        name: "Continuum Design System (CDS) & Raj Browser",
        github: "https://github.com/Rajaniraiyn/raj-browser",
        website: "https://cds-design.github.io",
        badge: "2021–2023 Archive",
        startDate: "2021-08-01",
        endDate: "2023-08-01",
        description: "Earlier foundational builds: my first Electron privacy browser (Raj Browser, plus awesome-electron-browsers at 98★) and a 180+-commit accessible component library (CDS).",
        details: [
            "Raj Browser sparked five years of professional Chromium and browser-engine work; awesome-electron-browsers remains an actively referenced index of Electron browser architectures.",
        ],
    },
];

export const explorations: Exploration[] = [
    {
        name: "tsllvm",
        tag: "Compiler · C / Rust / MLIR / OXC",
        href: "https://github.com/Rajaniraiyn/tsllvm",
        summary: "750+-commit experimental JavaScript/TypeScript-to-native AOT compiler built on OXC, MLIR, and LLVM with zero interpreter fallback and Test262 tracking.",
    },
    {
        name: "koi",
        tag: "UI & Agent Client · nsh / ACP",
        href: "https://github.com/Rajaniraiyn/koi",
        summary: "Six-target (macOS, Windows, Linux, iOS, Android, Web) agent client exploration on nsh unifying ACP, Claude, and Codex protocols under orthogonal room, input-modality, and split-panel axes.",
    },
    {
        name: "arut-land/a & one",
        tag: "Agent Daemon · Zero-tokio Rust",
        href: "https://github.com/arut-land/a",
        summary: "33-crate, zero-tokio per-user Rust agent daemon (2,100+ commits) with 20 extension crates, <10 MiB idle RSS budget, 72 allocator/indexing perf notes, and native SwiftUI/Compose/Linux surfaces.",
    },
    {
        name: "actuate",
        tag: "OS Automation · Rust / CLI",
        href: "https://github.com/Rajaniraiyn/actuate",
        summary: "Composable native desktop and mobile actuation giving agents background input, soft target-window cursor rendering, and token-lean accessibility snapshots.",
    },
    {
        name: "gdp-rs & @rajlang",
        tag: "Type Proofs & Language Roots",
        href: "https://github.com/Rajaniraiyn/gdp-rs",
        summary: "no_std Ghosts of Departed Proofs in Rust (compile-time invariants with zero runtime cost), continuing a language-design thread started with @rajlang in 2021.",
    },
];

export const upstreamContributions: UpstreamContribution[] = [
    {
        project: "longbridge/nsh",
        scope: "Cross-OS Native UI Framework (Rust) · 46 merged PRs",
        href: "https://github.com/longbridge/nsh/commits/main/?author=Rajaniraiyn",
        detail: "v0.10.0 contributor with 46 merged PRs and 100+ filed issues across macOS (NSHapticFeedbackManager haptics #5463, SF Symbols #5466), Windows (hosted-HWND focus/clipping/drag capture #6604–#6606, PerMonitorV2 manifests #5449, DWM backdrops), Linux (GTK overlay framing #6711, keypad focus #6697), Android (pointer click audio #5450), moveToTrash (#5442), DiffView stats (#5441/#5443), and element::to_json (#5418).",
    },
    {
        project: "assistant-ui & Agent Squad",
        scope: "Agent & Streaming Runtime SDKs · 10 merged PRs",
        href: "https://github.com/2FastLabs/agent-squad/pull/111",
        detail: "Merged 5 PRs in assistant-ui (#597 local runtime async-iterator streaming, thread import/export, reset) and 5 PRs in AWS-originated Agent Squad (#111 libsql/SQLite conversation persistence, OpenAI classifier, async API compatibility).",
    },
    {
        project: "tauri-apps/tauri & Zutron",
        scope: "Desktop Runtimes & Electron IPC",
        href: "https://github.com/tauri-apps/tauri/pull/9890",
        detail: "Merged const-fn dev-mode API refactor in Tauri (#9890), Electron WebContentsView state synchronization in Zutron (#67), and WebContents-ID typed async IPC in electron-bridge-ipc (#1, #2).",
    },
    {
        project: "TanStack/router, boltffi & smol-rs/polling",
        scope: "Web Routing, Android JNI & Windows IOCP",
        href: "https://github.com/boltffi/boltffi/pull/249",
        detail: "Merged Android JNI sync-callback load-crash fix in boltffi (#249), diagnosed ViewTransition promise rejections in TanStack Router (#7906), and submitted Windows IOCP SeqCst wakeup race fix in smol-rs/polling (#272).",
    },
];
