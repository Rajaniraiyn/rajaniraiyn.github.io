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
        description: "Swift and SwiftUI bindings for the official prebuilt Chromium Embedded Framework. Full Chrome tabs, extensions, and profiles without building Chromium.",
        details: [
            "Exposes Chromium's own tab model, Web Store extensions, chrome:// pages, bookmarks, passkeys, and omnibox suggestions as native Swift types under custom SwiftUI chrome.",
            "Decodes H.264, HEVC, and AAC through macOS VideoToolbox inside a sandboxed helper process; supports windowed, offscreen Metal/IOSurface, and headless modes.",
            "Measured against Chrome 158 on M2 across identical 16-tab workloads: 842 MiB vs. 1,096 MiB RSS (282 MiB vs. 921 MiB with background tab discard) and 0.53% vs. 1.29% idle CPU.",
            "One-command SwiftPM app bundling and code signing, CEF version bumps twice a week via CI, and skills for coding agents.",
        ],
    },
    {
        name: "jzon-rs",
        github: "https://github.com/Rajaniraiyn/jzon-rs",
        website: "https://crates.io/crates/jzon-rs",
        badge: "Rust · SIMD · 122★",
        startDate: "2026-06-01",
        endDate: "Present",
        description: "Zero-copy JSON parser and serializer for Rust, built on monomorphized proc-macros and hand-written ARM64 NEON and x86_64 AVX2 kernels.",
        details: [
            "Generates a typed state machine per struct at compile time. Keys up to 8 bytes match in one u64 compare, the next field is predicted in O(1), and no intermediate Value is allocated.",
            "Borrows unescaped &'de str slices straight from the input and pairs fast_float2 parsing with ryu and Schubfach-yy float formatting.",
            "Up to 57.70 GiB/s serialization, and 3.9x serde_json and 2.4x sonic-rs on real-world benchmarks across Apple Silicon, Linux Graviton, and Windows AVX2.",
            "Four crates on crates.io. jzon-rs-compat swaps out serde_json across a whole dependency tree with one [patch.crates-io] line.",
        ],
    },
    {
        name: "unffi",
        github: "https://github.com/Rajaniraiyn/unffi",
        website: "https://www.npmjs.com/package/unffi",
        badge: "Bun · Deno · Node FFI",
        startDate: "2026-06-01",
        endDate: "Present",
        description: "One FFI schema that runs on Bun (bun:ffi), Deno (Deno.dlopen), and Node.js (node:ffi, koffi fallback) with no runtime branching.",
        details: [
            "Picks each runtime's dlopen adapter through package export conditions, with full TypeScript parameter inference and using / await using cleanup.",
            "Includes an unplugin/Vite code generator for C headers and typed bindings for CoreFoundation, libc, and Windows kernel32.",
        ],
    },
    {
        name: "React Alien Signals",
        github: "https://github.com/Rajaniraiyn/react-alien-signals",
        website: "https://www.npmjs.com/package/react-alien-signals",
        badge: "React 19 · 71★ · 12K+ dl",
        startDate: "2024-12-01",
        endDate: "Present",
        description: "React 19 hooks for Alien Signals that stay tear-free under concurrent rendering. CI checks them against React Compiler and for SSR effect leaks.",
        details: [
            "Includes useSignalSelector, useDeferredSignalValue, commit-gated useSignalScope, and signal effects for the insertion, layout, and passive phases.",
            "batch() collapses intermediate computed and effect updates, which React's render-only batching can't do.",
        ],
    },
    {
        name: "caffeinate",
        github: "https://github.com/Rajaniraiyn/caffeinate",
        website: "https://github.com/Rajaniraiyn/caffeinate/releases",
        badge: "Rust · Win/Mac/Linux",
        startDate: "2026-11-01",
        endDate: "Present",
        description: "Keep-awake CLI and library in Rust. Same flags as macOS caffeinate, implemented natively on Windows, Linux (zbus/D-Bus), and macOS (objc2).",
        details: [
            "14 release artifacts per tag with SHA-256 manifests: Windows x64/ARM64 MSI and portable builds, Linux glibc/musl archives, DEB and RPM packages, and macOS binaries.",
        ],
    },
    {
        name: "svelte-sound",
        github: "https://github.com/Rajaniraiyn/svelte-sound",
        website: "https://www.npmjs.com/package/svelte-sound",
        badge: "Svelte 5 · 64★ · 20K+ dl",
        startDate: "2022-11-01",
        endDate: "Present",
        description: "Sound effects for Svelte UI interactions. Rebuilt for Svelte 5 and published through npm trusted publishing (OIDC).",
        details: [
            "Loads Howler on demand, so it is safe with SSR and partial hydration and the audio stays declarative.",
        ],
    },
    {
        name: "AI SDK Solid",
        github: "https://github.com/Rajaniraiyn/ai-sdk-solid",
        website: "https://www.npmjs.com/package/ai-sdk-solid",
        badge: "SolidJS · Streaming",
        startDate: "2025-09-01",
        endDate: "2025-10-01",
        description: "SolidJS bindings and streaming chat and completion primitives for the Vercel AI SDK.",
        details: [
            "Streams tokens and tool-call state straight into Solid signals, with no VDOM diffing.",
        ],
    },
    {
        name: "Windows 11 in the Browser",
        github: "https://github.com/Rajaniraiyn/windows11",
        website: "https://rajaniraiyn.dev/windows11/",
        badge: "Vanilla Web · 109★ · 52 forks",
        startDate: "2021-07-01",
        endDate: "2023-05-01",
        description: "The Windows 11 desktop shell, window manager, Action Center, and apps rebuilt without a framework, installable as a PWA.",
        details: [
            "Plain HTML, CSS, and JavaScript, built early on: boot and login flows, taskbar, Start menu, Run dialog, touch keyboard, and embedded Edge, VS Code, and Calculator.",
        ],
    },
    {
        name: "Continuum Design System (CDS) & Raj Browser",
        github: "https://github.com/Rajaniraiyn/raj-browser",
        website: "https://cds-design.github.io",
        badge: "2021–2023 Archive",
        startDate: "2021-08-01",
        endDate: "2023-08-01",
        description: "Early work: my first Electron privacy browser (Raj Browser, plus the awesome-electron-browsers list at 98★) and an accessible component library with 180+ commits (CDS).",
        details: [
            "Raj Browser is where five years of Chromium and browser work started. awesome-electron-browsers lists Electron-based browsers and how they are built.",
        ],
    },
];

export const explorations: Exploration[] = [
    {
        name: "tsllvm",
        tag: "Compiler · C / Rust / MLIR / OXC",
        href: "https://github.com/Rajaniraiyn/tsllvm",
        summary: "Experimental JavaScript/TypeScript-to-native AOT compiler on OXC, MLIR, and LLVM. No interpreter fallback, Test262 tracked, 750+ commits.",
    },
    {
        name: "koi",
        tag: "UI & Agent Client · nsh / ACP",
        href: "https://github.com/Rajaniraiyn/koi",
        summary: "Agent client on nsh for macOS, Windows, Linux, iOS, Android, and Web. Speaks ACP, Claude, and Codex protocols, with rooms, input modes, and split panels as independent axes.",
    },
    {
        name: "arut-land/a & one",
        tag: "Agent Daemon · Zero-tokio Rust",
        href: "https://github.com/arut-land/a",
        summary: "Per-user Rust agent daemon without tokio: 33 crates, 2,100+ commits, 20 extension crates, under 10 MiB idle RSS, and native SwiftUI, Compose, and Linux front ends.",
    },
    {
        name: "actuate",
        tag: "OS Automation · Rust / CLI",
        href: "https://github.com/Rajaniraiyn/actuate",
        summary: "Desktop and mobile automation for agents: background input, a soft cursor drawn on the target window, and compact accessibility snapshots.",
    },
    {
        name: "gdp-rs & @rajlang",
        tag: "Type Proofs & Language Roots",
        href: "https://github.com/Rajaniraiyn/gdp-rs",
        summary: "no_std Ghosts of Departed Proofs for Rust: compile-time invariants with no runtime cost. Picks up the language-design thread I started with @rajlang in 2021.",
    },
];

export const upstreamContributions: UpstreamContribution[] = [
    {
        project: "longbridge/nsh",
        scope: "Cross-OS Native UI Framework (Rust) · 46 merged PRs",
        href: "https://github.com/longbridge/nsh/commits/main/?author=Rajaniraiyn",
        detail: "46 merged PRs and 100+ issues, credited in v0.10.0. macOS: haptics (#5463), SF Symbols (#5466). Windows: hosted-HWND focus, clipping, and drag capture (#6604–#6606), PerMonitorV2 manifests (#5449), DWM backdrops. Linux: GTK overlay framing (#6711), keypad focus (#6697). Android: pointer click audio (#5450). Also moveToTrash (#5442), DiffView stats (#5441, #5443), and element::to_json (#5418).",
    },
    {
        project: "assistant-ui & Agent Squad",
        scope: "Agent & Streaming Runtime SDKs · 10 merged PRs",
        href: "https://github.com/2FastLabs/agent-squad/pull/111",
        detail: "5 merged PRs in assistant-ui (#597 async-iterator streaming for the local runtime, thread import/export, reset) and 5 in Agent Squad, originally from AWS (#111 libsql/SQLite conversation storage, OpenAI classifier, async API fixes).",
    },
    {
        project: "tauri-apps/tauri & Zutron",
        scope: "Desktop Runtimes & Electron IPC",
        href: "https://github.com/tauri-apps/tauri/pull/9890",
        detail: "const-fn dev-mode API refactor in Tauri (#9890), WebContentsView state sync in Zutron (#67), and typed async IPC keyed by WebContents ID in electron-bridge-ipc (#1, #2).",
    },
    {
        project: "TanStack/router, boltffi & smol-rs/polling",
        scope: "Web Routing, Android JNI & Windows IOCP",
        href: "https://github.com/boltffi/boltffi/pull/249",
        detail: "Fixed an Android JNI sync-callback crash on load in boltffi (#249), traced ViewTransition promise rejections in TanStack Router (#7906), and sent a fix for a Windows IOCP SeqCst wakeup race in smol-rs/polling (#272).",
    },
];
