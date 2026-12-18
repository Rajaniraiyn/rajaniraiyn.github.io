import { TextHighlighter, type TextHighlighterRef } from "@/components/fancy/text/text-highlighter"
import { DevToIcon, GithubIcon, LinkedinIcon, NPMIcon, RustIcon, XIcon } from '@/components/icons'
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from '@/components/ui/accordion'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress, ProgressIndicator, ProgressTrack } from "@/components/ui/progress"
import { Tooltip, TooltipPopup, TooltipTrigger } from '@/components/ui/tooltip'
import { useTheme } from "@/contexts/use-theme"
import { dispatchSummitLeave, dispatchSummitReached, hasCompletedGameProgress, useGameProgress } from '@/data/game-progress'
import { explorations, projects, upstreamContributions, type Project } from "@/data/projects"
import { stack, type Stack } from "@/data/stack"
import { works, type Company, type Work } from "@/data/works"
import { useGameElement } from '@/hooks/use-game-element'
import { formatDate } from '@/lib/date'
import { GameElement, GameSurface } from '@/lib/game-types'
import { cn } from '@/lib/utils'
import { createFileRoute } from '@tanstack/react-router'
import { ArrowUpRightIcon, BuildingIcon, ChevronRightIcon, ExternalLink, GithubIcon as GithubIconLucide } from 'lucide-react'
import type { Transition } from "motion"
import type { ComponentProps, KeyboardEvent, ReactNode } from 'react'
import { Children, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { z } from 'zod/mini'

const LazyGame = lazy(() => import('@/components/cheats/game').then(module => ({ default: module.Game })))
const LazyGitHubContributions = lazy(() => import('@/components/github-contributions').then(module => ({ default: module.GitHubContributions })))

export const Route = createFileRoute('/')({
    validateSearch: (search) => z.object({
        game: z.optional(z.boolean()),
    }).parse(search),
    component: RouteComponent,
})

function RouteComponent() {
    const { game: isGameActive } = Route.useSearch()

    const workExperienceTitleRef = useGameElement<HTMLHeadingElement>({
        type: GameElement.PLATFORM,
        surface: GameSurface.WOOD,
        collisionSides: { top: true, bottom: true, left: true, right: true },
    })
    const projectsTitleRef = useGameElement<HTMLHeadingElement>({
        type: GameElement.PLATFORM,
        surface: GameSurface.WOOD,
        collisionSides: { top: true, bottom: true, left: true, right: true },
    })
    const labTitleRef = useGameElement<HTMLHeadingElement>({
        type: GameElement.PLATFORM,
        surface: GameSurface.WOOD,
        collisionSides: { top: true, bottom: true, left: true, right: true },
    })
    const upstreamTitleRef = useGameElement<HTMLHeadingElement>({
        type: GameElement.PLATFORM,
        surface: GameSurface.WOOD,
        collisionSides: { top: true, bottom: true, left: true, right: true },
    })
    const techStackRef = useGameElement<HTMLDivElement>({
        type: GameElement.PLATFORM,
        surface: GameSurface.WOOD,
        collisionSides: { top: true, bottom: true, left: true, right: true },
    })
    const connectTitleRef = useGameElement<HTMLHeadingElement>({
        type: GameElement.PLATFORM,
        surface: GameSurface.WOOD,
        collisionSides: { top: true, bottom: true, left: true, right: true },
    })
    const connectDescriptionRef = useGameElement<HTMLParagraphElement>({
        type: GameElement.PLATFORM,
        surface: GameSurface.WOOD,
        collisionSides: { top: true },
    })
    const connectLinksRef = useGameElement<HTMLDivElement>({
        type: GameElement.PLATFORM,
        surface: GameSurface.WOOD,
        collisionSides: { top: true },
    })
    const connectFooterRef = useGameElement<HTMLDivElement>({
        type: GameElement.PLATFORM,
        surface: GameSurface.WOOD,
        collisionSides: { top: true },
    })
    const navigate = Route.useNavigate()

    return (
        <div className='space-y-10 scroll-pt-1'>
            <section className='px-2'>
                <h2 className='text-2xl font-bold sr-only'>About</h2>
                <About />
            </section>

            <section className='space-y-4 px-2 max-w-3xl mx-auto'>
                <h2 ref={workExperienceTitleRef} className='text-2xl font-bold font-departure-mono uppercase w-fit'>Work Experience</h2>
                <div className='flex flex-col gap-4 md:px-5'>
                    {(Object.entries(works) as [Company, Work][]).map(([key, work]) => (
                        <WorkExperience
                            key={key}
                            onOpen={() => navigate({ to: '/work/@{$company}', params: { company: key } })}
                            {...work}
                        />
                    ))}
                </div>
            </section>

            <section className='space-y-4 px-2'>
                <div className="space-y-1">
                    <h2 ref={projectsTitleRef} className='text-2xl font-bold font-departure-mono uppercase w-fit'>Shipped Open Source</h2>
                    <p className="text-xs text-muted-foreground">
                        Maintained libraries, cross-OS CLIs, and standalone builds with published packages or benchmarks.
                    </p>
                </div>
                <Accordion className='flex flex-col gap-3 md:px-5' multiple={false}>
                    {projects.map((project) => (
                        <ProjectRow key={project.name} {...project} />
                    ))}
                </Accordion>
            </section>

            <section className='space-y-4 px-2'>
                <div className="space-y-1">
                    <h2 ref={labTitleRef} className='text-2xl font-bold font-departure-mono uppercase w-fit'>Systems Lab &amp; Explorations</h2>
                    <p className="text-xs text-muted-foreground">
                        Bounded architecture sprints into AOT compilers, multi-OS UI runtimes, zero-tokio agent daemons, and type-level Rust proofs.
                    </p>
                </div>
                <div className="grid gap-3 md:px-5 sm:grid-cols-2">
                    {explorations.map((item) => (
                        <a
                            key={item.name}
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group rounded-2xl border border-border/60 bg-card/60 p-3.5 transition-colors hover:border-foreground/30 hover:bg-accent/40 space-y-1.5"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-semibold group-hover:underline">{item.name}</span>
                                <ArrowUpRightIcon className="size-3.5 text-muted-foreground group-hover:text-foreground shrink-0" />
                            </div>
                            <span className="text-[11px] text-muted-foreground/90 block">{item.tag}</span>
                            <p className="text-xs text-muted-foreground leading-relaxed">{item.summary}</p>
                        </a>
                    ))}
                </div>
            </section>

            <section className='space-y-4 px-2'>
                <div className="space-y-1">
                    <h2 ref={upstreamTitleRef} className='text-2xl font-bold font-departure-mono uppercase w-fit'>Upstream Ecosystem</h2>
                    <p className="text-xs text-muted-foreground">
                        Merged pull requests and platform root-cause fixes across third-party UI runtimes, desktop frameworks, routers, and Rust FFI/async crates.
                    </p>
                </div>
                <div className="flex flex-col gap-2.5 md:px-5">
                    {upstreamContributions.map((item) => (
                        <a
                            key={item.project}
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group rounded-2xl border border-border/60 bg-card/40 px-3.5 py-2.5 transition-colors hover:border-foreground/30 hover:bg-accent/40"
                        >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <span className="text-sm font-semibold group-hover:underline">{item.project}</span>
                                <span className="text-xs text-muted-foreground">{item.scope}</span>
                            </div>
                            <p className="text-xs text-muted-foreground leading-relaxed mt-1">{item.detail}</p>
                        </a>
                    ))}
                </div>
            </section>

            <section className='space-y-4 px-2 max-w-screen md:max-w-3xl mx-auto overflow-x-scroll'>
                <RenderWhenVisible placeholderHeight={150}>
                    <Suspense fallback={<div className="h-[150px]" aria-hidden />}>
                        <LazyGitHubContributions />
                    </Suspense>
                </RenderWhenVisible>
            </section>

            <section className='space-y-4 px-2'>
                <h2 ref={techStackRef} className='text-2xl font-bold font-departure-mono uppercase w-fit'>Stack</h2>
                <div className="grid [grid-template-columns:repeat(auto-fit,minmax(3rem,1fr))] gap-2">
                    {Object.entries(stack).map(([key, item]) => (
                        <TechStackItem key={key} stack={item} />
                    ))}
                </div>
            </section>

            <section className="space-y-4 px-2">
                <div className="relative z-10 space-y-2">
                    <h2 ref={connectTitleRef} className="text-2xl w-fit font-bold font-departure-mono uppercase">Connect</h2>
                    <p ref={connectDescriptionRef} className="text-muted-foreground max-w-3xl text-sm">
                        I go by <strong className="text-foreground font-medium">@rajaniraiyn</strong> everywhere. Reach out for systems, browser, runtime, or product engineering collaborations.
                    </p>
                </div>
                <div className="mx-auto max-w-4xl">
                    <div ref={connectLinksRef} className="bg-background gap-x-6 grid md:grid-cols-2 dark:bg-muted/50 rounded-xl border px-6 py-3 shadow-sm">
                        <SocialLink
                            icon={<GithubIcon />}
                            name="GitHub"
                            link="https://github.com/rajaniraiyn"
                            description="Source code across CefSwift, jzon-rs, unffi, tsllvm, and upstream PRs."
                        />
                        <SocialLink
                            icon={<LinkedinIcon />}
                            name="LinkedIn"
                            link="https://www.linkedin.com/in/rajaniraiyn/"
                            description="Engineering career timeline across Abacus.AI, Portal, and Santa Browser."
                        />
                        <SocialLink
                            icon={<XIcon />}
                            name="X (@rajaniraiyn)"
                            link="https://x.com/rajaniraiyn"
                            description="Notes on browsers, compilers, JS/TS runtimes, Rust perf, and agent harnesses."
                        />
                        <SocialLink
                            icon={<RustIcon />}
                            name="crates.io"
                            link="https://crates.io/users/Rajaniraiyn"
                            description="Published Rust crates including jzon-rs, jzon-rs-serde, and jzon-rs-compat."
                        />
                        <SocialLink
                            icon={<NPMIcon />}
                            name="npm"
                            link="https://www.npmjs.com/~rajaniraiyn"
                            description="TypeScript & runtime packages including unffi, react-alien-signals, and svelte-sound."
                        />
                        <SocialLink
                            icon={<DevToIcon />}
                            name="Writing (DEV)"
                            link="https://dev.to/rajaniraiyn"
                            description="Articles on cross-platform UI architecture, Electron internals, and developer tooling."
                        />
                    </div>
                </div>
                <p ref={connectFooterRef} className="text-muted-foreground max-w-lg mx-auto text-center text-sm">
                    Direct email:{" "}
                    <a className="hover:underline text-primary font-semibold" href="mailto:rajaniraiyn@gmail.com">rajaniraiyn@gmail.com</a>
                </p>
            </section>

            {isGameActive && (
                <Suspense fallback={null}>
                    <LazyGame />
                </Suspense>
            )}
        </div>
    )
}

function RenderWhenVisible({
    children,
    placeholderHeight,
}: {
    children: ReactNode
    placeholderHeight: number
}) {
    const containerRef = useRef<HTMLDivElement>(null)
    const [isVisible, setIsVisible] = useState(false)

    useEffect(() => {
        const element = containerRef.current
        if (!element) return

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true)
                    observer.disconnect()
                }
            },
            { rootMargin: '200px' },
        )

        observer.observe(element)
        return () => observer.disconnect()
    }, [])

    return (
        <div ref={containerRef} style={{ minHeight: placeholderHeight }}>
            {isVisible ? children : null}
        </div>
    )
}

function About() {
    return (
        <div className="space-y-3 text-sm sm:text-base leading-relaxed">
            <p>
                I’m <strong className="font-semibold">Rajaniraiyn (Raj)</strong>, a generalist systems, interaction, and product engineer working across the full depth of client software:{" "}
                <HighlightedTextWithPreview isFirst>native Chromium and VS Code forks, desktop apps, and OS integrations</HighlightedTextWithPreview>
                , alongside compilers, native FFI runtimes, developer CLIs, and{" "}
                <HighlightedTextWithPreview>AI agent harnesses</HighlightedTextWithPreview>
                .
            </p>
            <p>
                I care equally about low-level execution and{" "}
                <HighlightedTextWithPreview>interaction &amp; design engineering</HighlightedTextWithPreview>
                . I’m comfortable deep inside{" "}
                <HighlightedTextWithPreview>large C++/Rust codebases, SIMD kernels, and native OS bridges</HighlightedTextWithPreview>{" "}
                while sweating design systems, animated browser chrome, flicker-free terminal renderers, and{" "}
                <HighlightedTextWithPreview>fine-grained reactive UI</HighlightedTextWithPreview>
                .
            </p>
            <p>
                At <strong className="font-semibold">Abacus.AI</strong>, I build the shared Rust/TS coding-agent runtime, split-buffer TUI, AST shell sandbox, and release infrastructure across our CLI, VS Code fork, extension, and desktop app. Previously{" "}
                <HighlightedTextWithPreview>Founding Engineer at Portal</HighlightedTextWithPreview>{" "}
                and engineer inside the{" "}
                <HighlightedTextWithPreview>Chromium C++ tree at Santa Browser</HighlightedTextWithPreview>
                .
            </p>
        </div>
    )
}

function HighlightedTextWithPreview({ children, isFirst }: { children: ReactNode, isFirst?: boolean }) {
    const { resolvedTheme } = useTheme();
    const [hasCompletedGame, setHasCompletedGame] = useGameProgress();

    const registerPlatform = useGameElement<HTMLElement>({
        type: GameElement.PLATFORM,
        collisionSides: { top: true },
        surface: GameSurface.CARPET,
        events: isFirst ? {
            onPlayerEnter: () => {
                if (hasCompletedGame || hasCompletedGameProgress()) return;

                setHasCompletedGame(true);
                dispatchSummitReached();
            },
            onPlayerLeave: () => {
                dispatchSummitLeave();
            },
        } : undefined,
    })
    const attachHighlighterRef = useCallback((instance: TextHighlighterRef | null) => {
        registerPlatform(instance?.componentElement ?? null)
    }, [registerPlatform])

    const highlighterProps = {
        className: "rounded-sm px-px mix-blend-multiply",
        highlightColor: resolvedTheme === "dark"
            ? ["hsl(30, 70%, 45%)", "hsl(25, 85%, 35%)", "hsl(20, 90%, 25%)"]
            : ["hsl(45, 80%, 85%)", "hsl(35, 90%, 90%)", "hsl(40, 85%, 95%)"],
        useInViewOptions: { once: true, initial: true, amount: 0.1 },
        transition: { type: "spring", duration: 0.8, delay: 0.1, bounce: 0 } satisfies Transition,
    } satisfies Omit<ComponentProps<typeof TextHighlighter>, "children">;

    return <TextHighlighter ref={attachHighlighterRef} {...highlighterProps}>{children}</TextHighlighter>;
}

function WorkExperience({ title, company, companyUrl, summary, icon, startDate, endDate, className, onOpen }: Work & { className?: string; onOpen: () => void }) {
    const platformRef = useGameElement<HTMLDivElement>({
        type: GameElement.PLATFORM,
        surface: GameSurface.CONCRETE,
    })

    const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen()
        }
    }

    return (
        <Card
            ref={platformRef}
            role="link"
            tabIndex={0}
            onClick={onOpen}
            onKeyDown={handleKeyDown}
            className={cn(
                'group cursor-pointer p-3.5 gap-1.5 transition-colors hover:border-foreground/30 hover:bg-accent/30 focus-visible:ring-2 focus-visible:ring-ring',
                'supports-[corner-shape:squircle]:corner-shape-squircle supports-[corner-shape:squircle]:rounded-3xl',
                'before:supports-[corner-shape:squircle]:corner-shape-squircle before:supports-[corner-shape:squircle]:rounded-3xl',
                className,
            )}
        >
            <CardHeader className="p-0 flex justify-between flex-row items-start gap-3">
                <Avatar className="size-10 sm:size-11 rounded-xl bg-transparent mt-0.5 shrink-0">
                    <AvatarImage src={icon} alt={company} />
                    <AvatarFallback>
                        <BuildingIcon className="size-4" />
                    </AvatarFallback>
                </Avatar>
                <div className='flex-1 min-w-0 space-y-1'>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <CardTitle className="text-base font-semibold flex items-center gap-1.5">
                            <span>{title}</span>
                            <span className="text-muted-foreground font-normal">·</span>
                            <a
                                href={companyUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="text-foreground/90 hover:underline"
                            >
                                {company}
                            </a>
                        </CardTitle>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                            <time dateTime={startDate}>{formatDate(startDate)}</time> – <time dateTime={endDate}>{formatDate(endDate)}</time>
                        </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                        {summary}
                    </p>
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-primary/80 group-hover:text-primary pt-0.5">
                        Read engineering milestones
                        <ChevronRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                </div>
            </CardHeader>
        </Card>
    )
}

function ProjectRow({ name, github, website, badge, startDate, endDate, description, details }: Project) {
    const platformRef = useGameElement<HTMLDivElement>({
        type: GameElement.PLATFORM,
        surface: GameSurface.WOOD,
    })

    return (
        <AccordionItem
            render={<div ref={platformRef} />}
            className={cn(
                'px-3 py-2 gap-1 border border-border/60 bg-card/60 last:border-b-1',
                'supports-[corner-shape:squircle]:corner-shape-squircle supports-[corner-shape:squircle]:rounded-2xl',
                'before:supports-[corner-shape:squircle]:corner-shape-squircle before:supports-[corner-shape:squircle]:rounded-2xl'
            )}
        >
            <div className="flex items-center justify-between gap-2">
                <AccordionTrigger className="p-0 flex-1 flex flex-row justify-between items-center text-left [&[data-panel-open]_svg[data-chevron]]:rotate-90 group">
                    <div className="min-w-0 pr-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-base font-semibold">{name}</span>
                            {badge && (
                                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 font-normal">
                                    {badge}
                                </Badge>
                            )}
                        </div>
                        <span className="text-xs text-muted-foreground block mt-0.5">
                            {startDate && endDate && (
                                startDate.slice(0, 7) === endDate.slice(0, 7)
                                    ? formatDate(startDate)
                                    : `${formatDate(startDate)} – ${formatDate(endDate)}`
                            )}
                        </span>
                    </div>
                </AccordionTrigger>
                <ProjectLinks github={github} website={website} />
            </div>
            <AccordionPanel className="text-sm text-muted-foreground mt-2 pt-2 border-t border-border/40">
                <div className="text-foreground/90 text-xs sm:text-sm leading-relaxed">{description}</div>
                {details.length > 0 && (
                    <ul className="list-disc ml-4 mt-2 space-y-1 text-xs leading-relaxed">
                        {Children.toArray(details).map((item, i) => (
                            <li key={i}>{item}</li>
                        ))}
                    </ul>
                )}
            </AccordionPanel>
        </AccordionItem>
    )
}

function ProjectLinks({ github, website }: { github?: string; website?: string }) {
    if (!github && !website) return null
    return (
        <div className="flex items-center gap-2 shrink-0 pl-2">
            {github && (
                <a
                    href={github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md hover:bg-accent/50"
                    title={`View ${github} on GitHub`}
                    aria-label="View repository on GitHub"
                >
                    <GithubIconLucide className="size-4" />
                </a>
            )}
            {website && (
                <a
                    href={website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md hover:bg-accent/50"
                    title={`Open ${website}`}
                    aria-label="Visit project link"
                >
                    <ExternalLink className="size-4" />
                </a>
            )}
        </div>
    )
}

function TechStackItem({ stack }: { stack: Stack }) {
    const [isTooltipOpen, setIsTooltipOpen] = useState(false)
    const [isPlayerIn, setIsPlayerIn] = useState(false)
    const platformRef = useGameElement<SVGSVGElement>({
        type: GameElement.PLATFORM,
        surface: GameSurface.WOOD,
        collisionSides: { top: true },
        events: {
            onPlayerEnter: () => { setIsPlayerIn(true); setIsTooltipOpen(true) },
            onPlayerLeave: () => { setIsPlayerIn(false); setIsTooltipOpen(false) },
        }
    })
    return (
        <Tooltip delay={0} closeDelay={0} hoverable={false} trackCursorAxis={isPlayerIn ? 'none' : 'x'} open={isTooltipOpen} onOpenChange={setIsTooltipOpen}>
            <TooltipTrigger render={<stack.icon ref={platformRef} />} tabIndex={0} className="size-full cursor-help" />
            <TooltipPopup
                side={isPlayerIn ? 'bottom' : 'top'}
                align={isPlayerIn ? 'start' : 'center'}
                className='max-w-xs flex-col gap-2'
            >
                <div className="space-y-1">
                    <h3 className="text-sm font-semibold">{stack.name}</h3>
                    <p className="text-xs text-balance leading-relaxed">{stack.description}</p>
                </div>
                <Progress value={stack.proficiency * 100} className="w-full">
                    <ProgressTrack>
                        <ProgressIndicator className="bg-gradient-to-t from-secondary to-primary rounded" />
                    </ProgressTrack>
                </Progress>
            </TooltipPopup>
        </Tooltip>
    )
}

const SocialLink = ({
    icon,
    name,
    link,
    description,
}: {
    icon: ReactNode;
    name: string;
    link: string;
    description: string;
}) => {
    const platformRef = useGameElement<HTMLAnchorElement>({
        type: GameElement.PLATFORM,
        surface: GameSurface.WOOD,
        collisionSides: { top: true },
    })
    return (
        <a
            ref={platformRef}
            target="_blank"
            rel="noopener noreferrer"
            href={link}
            className="grid hover:bg-secondary hover:rounded-xl grid-cols-[auto_1fr] items-center rounded-b-none gap-3 border-b border-dashed p-3 last:border-b-0 transition-colors"
        >
            <div className="bg-muted border-foreground/5 flex size-11 items-center justify-center rounded-lg border shrink-0">
                {icon}
            </div>
            <div className="space-y-0.5 min-w-0">
                <h3 className="text-sm font-medium">{name}</h3>
                <p className="text-muted-foreground line-clamp-2 text-xs leading-snug">
                    {description}
                </p>
            </div>
        </a>
    );
};
