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
            "Unified the coding-agent runtime shared across the CLI, VS Code extension, VS Code editor fork (CodeLLM), desktop app, and cloud-CLI backend.",
            "Cut average cost per task on CodeLLM by ~50% through cache-aware routing, cached context compaction, deferred MCP tool search, and repetition detection.",
            "Helped take the agent harness to #1 on Terminal-Bench 2 while expanding internal evals from 11 to 27 real-world benchmark tasks with latency and cost telemetry.",
            "Shipped parallel subagent sessions with direct follow-up messaging, parked tool waits for silent clients, and structured tool-result paging.",
        ],
        tags: ["Rust + TypeScript", "VS Code Fork", "MCP", "Terminal-Bench 2"],
    },
    {
        date: "Jul – Sep 2026",
        title: "Rust Core & Flicker-Free Split-Buffer Terminal Renderer",
        points: [
            "Moved performance-critical filesystem, process, and OS integration paths into a shared Rust core behind TypeScript client surfaces.",
            "Built a custom synchronized split-buffer TUI renderer (no alternate screen, zero flicker).",
            "Cut first TUI paint from 2,013 ms to 247 ms (8.1x) and warm CLI startup from 151 ms to 57 ms (2.6x).",
            "Cut p95 keystroke-to-frame latency from 4.76 ms to 1.10 ms (4.3x) and peak RSS from 361 MiB to 275 MiB on a 2,000-line diff mount.",
        ],
        tags: ["Rust", "Split-Buffer TUI", "Low-Latency Rendering"],
    },
    {
        date: "Apr – Oct 2026",
        title: "Desktop Code Mode, VS Code Extension & AG-UI Renderer Rewrite",
        points: [
            "Built desktop Code Mode (composer, live preview pane, session and worktree UI, per-mode MCP management, built-in browser MCP with per-tool permissions) and wired the VS Code extension to the CLI over JSON-RPC.",
            "Led a ground-up AG-UI wire and typed-transport renderer rewrite for the open-source desktop bot client (abacusai-bot): chat, bots, sessions, routines, artifacts, onboarding, and a native macOS notch surface.",
            "Split the rewritten renderer to also run in the browser against a headless host.",
            "Shipped extension design tokens, focus choreography, high-contrast parity, and interactive CLI end-to-end tests.",
        ],
        tags: ["Electron", "AG-UI", "macOS Notch", "JSON-RPC"],
    },
    {
        date: "Sep – Oct 2026",
        title: "Multi-Shell AST Command Sandbox & Parallel Git Worktrees",
        points: [
            "Built a static and dynamic command safety analyzer parsing sh, bash, PowerShell, and Windows CMD into ASTs across 10+ execution risk signals.",
            "Parallelized isolated Git worktree setup with object reuse for concurrent agent sessions, cutting submodule repo setup from 5,835 ms to 1,733 ms (3.4x).",
        ],
        tags: ["AST Sandboxing", "POSIX / PowerShell / CMD", "Git Worktrees"],
    },
    {
        date: "Sep – Dec 2026",
        title: "Cross-OS Packaging, 5.6x Smaller Bundles & Differential Updaters",
        points: [
            "Shrank desktop app.asar from 397 MB to 71 MB (5.6x) via Vite-externals allow-list packaging and cut the public Windows x64 installer from 149.5 MB to 132.4 MB.",
            "Shipped blockmap differential updates on macOS ARM64 (84 MB vs. 726 MB full, 88% smaller) and cut Windows ARM64 CI build steps from 80 to 34 minutes (x64: 81 to 50 min).",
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
            "Authored over 60% of commits (5,492+) across the core browser, SDK, agent backend, search, and distribution repositories as Founding Engineer.",
            "Built the custom Chromium/Electron AI browser foundation and Portal Search (lazy-loaded results, request cancellation, configurable Brave and Exa providers).",
            "Wrote a resumable migration CLI that moved 15,150 eligible active accounts from Firebase and Redis onto Supabase PostgreSQL + pgvector with zero downtime and on-demand fallback for older accounts.",
        ],
        tags: ["Founding Eng", "Custom Chromium/Electron", "PostgreSQL / pgvector"],
    },
    {
        date: "Jun 2024 – Sep 2025",
        title: "5-Package Multi-Provider Inference SDK & Resumable Streams",
        points: [
            "Designed, versioned, and released a 5-package HTTP inference SDK across 5+ LLM providers with a dynamic provider registry and parallel tool streaming.",
            "Added reasoning/thinking delimiter parsing and malformed tool-call retry recovery for local models (Ollama, llama.cpp).",
            "Built reconnectable SSE streams and Redis rate-limiting middleware for the agent backend.",
        ],
        tags: ["TypeScript SDK", "Streaming SSE", "Local LLMs"],
    },
    {
        date: "Jan 2025 – Dec 2025",
        title: "Native macOS Trackpad Gestures, WebRTC Voice & Animated Chrome",
        points: [
            "Engineered native macOS two-finger trackpad swipe navigation across Objective-C++/C++ and TypeScript with cursor-bounds guards.",
            "Built custom browser interaction craft: Spaces, an animated collapsible vertical tabbar, TabsBoundsAnimator layout transitions, and realtime WebRTC voice/transcription UI.",
        ],
        tags: ["Objective-C++", "Interaction Eng", "WebRTC"],
    },
    {
        date: "Jun 2025 – Mar 2026",
        title: "Chrome Extensions, Profile Partitioning & Browser Resilience",
        points: [
            "Integrated Chrome extension API preloads, RPC-backed extension management, encrypted local storage, and reactive filesystem userscripts.",
            "Implemented profile and tab partitioning with ad-block diagnostics, grouped-tab crash recovery, and V8 heap-crash mitigations for oversized chat histories.",
        ],
        tags: ["Chrome Extensions", "V8 Internals", "Desktop Reliability"],
    },
    {
        date: "Nov 2025 – Mar 2026",
        title: "CDP Accessibility Engine, Agent Sandboxing & Engineering Leadership",
        points: [
            "Built the browser agent layer over Chrome DevTools Protocol: cross-iframe accessibility-tree extraction, CDP lifecycle management, glob-rule network sandbox permissions, live preview/captions overlays, and local Pyodide Python execution.",
            "Mentored distributed engineers across time zones and built headless browser test services plus 5+ automated browser-agent eval harnesses.",
        ],
        tags: ["CDP", "Pyodide", "Sandboxing", "Mentorship"],
    },
];

const santaTimeline: TimelineEntry[] = [
    {
        date: "Jan 2022 – Dec 2022",
        title: "Initial Electron Prototype & Ad-Block Research",
        points: [
            "Built the initial working Electron browser prototype during undergrad, laying the groundwork for the move to a native Chromium fork.",
            "Evaluated filter-list ad and tracker-blocking engines and validated early Windows and Android Chromium builds with senior browser engineers.",
        ],
        tags: ["Electron", "Ad Blocking", "Prototyping"],
    },
    {
        date: "Jan 2023 – Dec 2023",
        title: "Native Chromium C++ Fork, Custom Mojo IPC & 13% Faster NTP",
        points: [
            "Worked directly inside the native Chromium C++ source tree across Windows and Android.",
            "Exposed custom Mojo IPC interfaces for the New Tab Page, cutting NTP load time by 13%.",
            "Integrated filter-list ad blocking, resolved QA and user filter issues, and refined native browser settings.",
        ],
        tags: ["Chromium C++", "Mojo IPC", "Windows & Android"],
    },
    {
        date: "2023",
        title: "Windows Mini-Installer WebUI, Extensions & Playwright QA",
        points: [
            "Built the React/TypeScript/Vite Windows mini-installer WebUI with install progress, error recovery, and telemetry.",
            "Shipped search extensions and the rewards/offer-wall dashboard, instrumented Grafana diagnostics, and built automated Playwright end-to-end suites.",
        ],
        tags: ["Windows Installer", "Playwright", "Grafana"],
    },
];

export const works: { [key in Company]: Work } = {
    abacus: {
        title: 'Software Engineer',
        company: 'Abacus.AI',
        companyUrl: 'https://abacus.ai',
        summary: 'Shared Rust/TS coding-agent runtime across CLI, VS Code fork, extension, and desktop. ~50% lower cost/task, #1 Terminal-Bench 2, 8.1x faster TUI paint, and 5.6x smaller desktop bundles.',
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
        summary: 'Spearheaded the custom Chromium/Electron AI browser, Objective-C++ trackpad gestures, Chrome extensions, CDP agent sandbox, 5-package inference SDK, and Postgres/pgvector migration.',
        icon: "https://www.google.com/s2/favicons?domain=portal.so&sz=128",
        startDate: "2023-12-01",
        endDate: "2026-03-01",
        highlights: [
            { value: "5,492+", label: "Commits (>60% core)" },
            { value: "15,150", label: "Accounts migrated live" },
            { value: "5 pkgs", label: "Multi-provider SDK" },
            { value: "0 to 1", label: "AI browser & search" },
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
            { value: "Win+And", label: "Cross-OS builds" },
            { value: "WebUI", label: "Windows mini-installer" },
        ],
        timeline: santaTimeline,
    },
};
