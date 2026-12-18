import SantaBrowserIcon from '@/assets/images/santabrowser-favicon.svg'

export type TimelineEntry = {
    date: string;
    title: string;
    points: string[];
    tags?: string[];
};

export type HighlightStat = {
    value: string;
    label: string;
};

export type Work = {
    title: string
    company: string
    companyUrl: string
    summary: string
    icon: string
    startDate: string
    endDate: string
    highlights: HighlightStat[]
    timeline: TimelineEntry[]
}

export const COMPANIES = ['abacus', 'portal', 'santa'] as const

export type Company = (typeof COMPANIES)[number]

export const abacusTimeline: TimelineEntry[] = [
    {
        date: "Mar – Dec 2026",
        title: "Shared Agent Runtime, Cost Optimization & #1 Terminal-Bench 2",
        points: [
            "Unified the coding-agent runtime used by the CLI, VS Code extension, VS Code fork, desktop app, and cloud CLI backend.",
            "Cut average cost per task on CodeLLM by ~50% with cache-aware routing, cached context compaction, deferred MCP tool search, and repetition detection.",
            "Helped take the agent harness to #1 on Terminal-Bench 2. Grew internal evals from 11 to 27 real-world tasks with latency and cost telemetry.",
            "Shipped parallel subagent sessions with follow-up messaging, parked tool waits for silent clients, and paged tool results.",
        ],
        tags: ["Rust + TypeScript", "VS Code Fork", "MCP", "Terminal-Bench 2"],
    },
    {
        date: "Jul – Sep 2026",
        title: "Rust Core & Flicker-Free Split-Buffer Terminal Renderer",
        points: [
            "Moved performance-critical filesystem, process, and OS integration paths into a shared Rust core behind TypeScript client surfaces.",
            "Built a synchronized split-buffer TUI renderer: no alternate screen, no flicker.",
            "Cut first TUI paint from 2,013 ms to 247 ms (8.1x) and warm CLI startup from 151 ms to 57 ms (2.6x).",
            "Cut p95 keystroke-to-frame latency from 4.76 ms to 1.10 ms (4.3x) and peak RSS from 361 MiB to 275 MiB on a 2,000-line diff mount.",
        ],
        tags: ["Rust", "Split-Buffer TUI", "Low-Latency Rendering"],
    },
    {
        date: "Apr – Oct 2026",
        title: "Desktop Code Mode, VS Code Extension & AG-UI Renderer Rewrite",
        points: [
            "Built the desktop app's coding surface (composer, live preview pane, session and worktree UI, MCP management, built-in browser MCP with per-tool permissions) and wired the VS Code extension to the CLI over JSON-RPC.",
            "Led the rewrite of the open-source desktop bot client (abacusai-bot) onto the AG-UI protocol with typed transports: chat, bots, sessions, routines, artifacts, onboarding, and a native macOS notch surface.",
            "Made the new renderer also run in a plain browser against a headless host.",
            "Added extension design tokens, focus handling, high-contrast parity, and interactive CLI end-to-end tests.",
        ],
        tags: ["Electron", "AG-UI", "macOS Notch", "JSON-RPC"],
    },
    {
        date: "Sep – Oct 2026",
        title: "Multi-Shell AST Command Sandbox & Parallel Git Worktrees",
        points: [
            "Built a static and dynamic command safety analyzer that parses sh, bash, PowerShell, and CMD into ASTs and checks 10+ risk signals.",
            "Parallelized Git worktree setup with object reuse for concurrent agent sessions. Setup on a repo with submodules went from 5,835 ms to 1,733 ms (3.4x).",
        ],
        tags: ["AST Sandboxing", "POSIX / PowerShell / CMD", "Git Worktrees"],
    },
    {
        date: "Sep – Dec 2026",
        title: "Cross-OS Packaging, 5.6x Smaller Bundles & Differential Updaters",
        points: [
            "Shrank the desktop app.asar from 397 MB to 71 MB (5.6x) with allow-list packaging of Vite externals, and cut the Windows x64 installer from 149.5 MB to 132.4 MB.",
            "Shipped blockmap differential updates on macOS ARM64 (84 MB instead of 726 MB) and cut the Windows CI build step from 80 to 34 min on ARM64 and 81 to 50 min on x64.",
            "Hardened Windows (npm, PowerShell 5.1/7, CMD), macOS, and Linux installs with staged binary validation, automatic rollback, platform-aware file locking, and corporate OS proxy/certificate support.",
        ],
        tags: ["Release Infra", "Differential Updates", "Win / Mac / Linux"],
    },
];

const portalTimeline: TimelineEntry[] = [
    {
        date: "Dec 2023 – May 2024",
        title: "Founding Architecture, Portal Search & Zero-Downtime Migration",
        points: [
            "Wrote 5,492+ commits, over 60% of core repo history, across the browser, SDK, agent backend, search, and distribution repos.",
            "Built the base of the Chromium/Electron AI browser and Portal Search (lazy-loaded results, request cancellation, Brave and Exa providers).",
            "Wrote a resumable migration CLI that moved 15,150 active accounts from Firebase and Redis to Supabase Postgres + pgvector with zero downtime, plus on-demand fallback for older accounts.",
        ],
        tags: ["Founding Eng", "Custom Chromium/Electron", "PostgreSQL / pgvector"],
    },
    {
        date: "Jun 2024 – Sep 2025",
        title: "5-Package Multi-Provider Inference SDK & Resumable Streams",
        points: [
            "Designed and released a 5-package HTTP inference SDK for 5+ LLM providers, with a dynamic provider registry and parallel tool streaming.",
            "Added reasoning-block parsing and retries for malformed tool calls from local models (Ollama, llama.cpp).",
            "Built reconnectable SSE streams and Redis rate-limiting middleware for the agent backend.",
        ],
        tags: ["TypeScript SDK", "Streaming SSE", "Local LLMs"],
    },
    {
        date: "Jan 2025 – Dec 2025",
        title: "Native macOS Trackpad Gestures, WebRTC Voice & Animated Chrome",
        points: [
            "Built native macOS two-finger swipe navigation in Objective-C++/C++ and TypeScript, with cursor-bounds guards.",
            "Built Spaces, an animated collapsible vertical tab bar, TabsBoundsAnimator layout transitions, and realtime WebRTC voice and transcription UI.",
        ],
        tags: ["Objective-C++", "Animation", "WebRTC"],
    },
    {
        date: "Jun 2025 – Mar 2026",
        title: "Chrome Extensions, Profile Partitioning & Browser Resilience",
        points: [
            "Added Chrome extension API preloads, RPC-backed extension management, encrypted local storage, and live-reloading filesystem userscripts.",
            "Implemented profile and tab partitioning, ad-block diagnostics, grouped-tab crash recovery, and fixes for V8 heap crashes on very long chat histories.",
        ],
        tags: ["Chrome Extensions", "V8 Internals", "Desktop Reliability"],
    },
    {
        date: "Nov 2025 – Mar 2026",
        title: "CDP Browser Agent, Sandboxing & Mentoring",
        points: [
            "Built the browser agent layer on Chrome DevTools Protocol: cross-iframe accessibility-tree extraction, CDP lifecycle management, glob-based network permissions, live preview and caption overlays, and local Python via Pyodide.",
            "Mentored engineers across time zones. Built headless browser test services and 5+ browser-agent eval harnesses.",
        ],
        tags: ["CDP", "Pyodide", "Sandboxing", "Mentorship"],
    },
];

const santaTimeline: TimelineEntry[] = [
    {
        date: "Jan 2022 – Dec 2022",
        title: "Project Intern: Electron Prototype & Ad-Block Research",
        points: [
            "Built the first Electron prototype of the browser while still in college, before the move to a native Chromium fork.",
            "Compared filter-list ad and tracker blocking engines and tested early Windows and Android Chromium builds with the senior browser team.",
        ],
        tags: ["Electron", "Ad Blocking", "Prototyping"],
    },
    {
        date: "Jan 2023 – Dec 2023",
        title: "Native Chromium C++ Fork, Custom Mojo IPC & 13% Faster NTP",
        points: [
            "Worked in the Chromium C++ source tree on Windows and Android builds.",
            "Added custom Mojo IPC interfaces for the New Tab Page, cutting its load time by 13%.",
            "Integrated filter-list ad blocking, fixed QA and user-reported filter bugs, and reworked native browser settings.",
        ],
        tags: ["Chromium C++", "Mojo IPC", "Windows & Android"],
    },
    {
        date: "Jan 2023 – Dec 2023",
        title: "Windows Mini-Installer WebUI, Extensions & Playwright QA",
        points: [
            "Built the Windows mini-installer WebUI in React, TypeScript, and Vite, with install progress, error recovery, and telemetry.",
            "Shipped search extensions and the rewards dashboard, added Grafana diagnostics, and wrote Playwright end-to-end suites.",
        ],
        tags: ["Windows Installer", "Playwright", "Grafana"],
    },
];

export const works: { [key in Company]: Work } = {
    abacus: {
        title: 'Software Engineer',
        company: 'Abacus.AI',
        companyUrl: 'https://abacus.ai',
        summary: 'Shared Rust/TS coding-agent runtime behind the CLI, VS Code fork, extension, and desktop app. ~50% lower cost per task, #1 on Terminal-Bench 2, 8.1x faster first TUI paint, 5.6x smaller desktop bundle.',
        icon: "https://www.google.com/s2/favicons?domain=abacus.ai&sz=128",
        startDate: "2026-03-01",
        endDate: 'Present',
        highlights: [
            { value: "~50%", label: "Lower cost per task" },
            { value: "#1", label: "Terminal-Bench 2" },
            { value: "8.1x", label: "Faster first TUI paint" },
            { value: "5.6x", label: "Smaller app.asar" },
        ],
        timeline: abacusTimeline,
    },
    portal: {
        title: 'Founding Engineer',
        company: 'Portal',
        companyUrl: 'https://portal.so',
        summary: 'Founding engineer on a Chromium/Electron AI browser. Built native trackpad gestures, Chrome extension support, the CDP agent sandbox, a 5-package inference SDK, and the Postgres/pgvector migration.',
        icon: "https://www.google.com/s2/favicons?domain=portal.so&sz=128",
        startDate: "2023-12-01",
        endDate: "2026-03-01",
        highlights: [
            { value: "5,492+", label: "Commits, 60%+ of core repos" },
            { value: "15,150", label: "Accounts migrated live" },
            { value: "5 pkgs", label: "Multi-provider SDK" },
            { value: "5+", label: "Browser-agent eval harnesses" },
        ],
        timeline: portalTimeline,
    },
    santa: {
        title: 'Software Developer',
        company: 'Santa Browser',
        companyUrl: 'https://santabrowser.com',
        summary: 'Native Chromium C++ fork across Windows and Android, custom Mojo IPC (13% faster New Tab Page), Windows mini-installer WebUI, ad-block filters, and Playwright QA.',
        icon: SantaBrowserIcon,
        startDate: "2022-01-01",
        endDate: "2023-12-01",
        highlights: [
            { value: "13%", label: "Faster New Tab Page" },
            { value: "C++", label: "Chromium & Mojo IPC" },
            { value: "2 OSes", label: "Windows & Android builds" },
            { value: "WebUI", label: "Windows mini-installer" },
        ],
        timeline: santaTimeline,
    },
};
