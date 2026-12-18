import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { COMPANIES, works } from '@/data/works'
import { formatDate } from '@/lib/date'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeftIcon, BuildingIcon, CalendarIcon, ExternalLink } from 'lucide-react'
import { z } from 'zod/mini'

const validateParams = z.object({
    company: z.enum(COMPANIES),
})

export const Route = createFileRoute('/work/@{$company}')({
    beforeLoad: ({ params }) => validateParams.parse(params),
    loader: async ({ context }) => works[context.company],
    component: RouteComponent,
})

function RouteComponent() {
    const work = Route.useLoaderData()

    return (
        <div className='space-y-8 scroll-pt-1 px-2 max-w-3xl mx-auto'>
            <div>
                <Link
                    to="/"
                    className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-2.5 py-1.5 rounded-md border border-border/60 hover:bg-accent/50"
                >
                    <ArrowLeftIcon className="size-3.5" />
                    <span>All work &amp; projects</span>
                </Link>
            </div>

            <section className='space-y-6'>
                <div className='flex flex-col sm:flex-row sm:items-center gap-4'>
                    <Avatar className="size-16 sm:size-20 rounded-2xl bg-muted border border-border shrink-0">
                        <AvatarImage src={work.icon} alt={work.company} />
                        <AvatarFallback className="rounded-2xl">
                            <BuildingIcon className="size-7" />
                        </AvatarFallback>
                    </Avatar>

                    <div className='space-y-1.5 min-w-0'>
                        <div className='flex flex-wrap items-baseline gap-x-3 gap-y-1'>
                            <h1 className='text-2xl sm:text-3xl font-bold font-departure-mono uppercase tracking-tight'>
                                {work.company}
                            </h1>
                            <a
                                href={work.companyUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                            >
                                <ExternalLink className="size-3" />
                                Visit
                            </a>
                        </div>
                        <div className='flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground'>
                            <span className='font-medium text-foreground/90'>{work.title}</span>
                            <span className='inline-flex items-center gap-1.5 text-xs'>
                                <CalendarIcon className="size-3.5" />
                                <time dateTime={work.startDate}>{formatDate(work.startDate)}</time>
                                <span>to</span>
                                <time dateTime={work.endDate}>{formatDate(work.endDate)}</time>
                            </span>
                        </div>
                        <p className='text-sm text-muted-foreground leading-relaxed pt-0.5'>
                            {work.summary}
                        </p>
                    </div>
                </div>

                {work.highlights.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {work.highlights.map((stat) => (
                            <div
                                key={stat.label}
                                className="rounded-xl border border-border/60 bg-card/50 px-3 py-2.5 space-y-0.5"
                            >
                                <div className="text-lg sm:text-xl font-bold font-departure-mono tracking-tight text-foreground">
                                    {stat.value}
                                </div>
                                <div className="text-xs text-muted-foreground leading-snug">
                                    {stat.label}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <section className='space-y-5'>
                <h2 className='text-lg font-bold font-departure-mono uppercase tracking-tight'>
                    Milestones
                </h2>

                <div className="relative pl-5 sm:pl-6">
                    <div className="absolute left-[5px] top-[28px] bottom-6 w-px bg-border/80" aria-hidden />

                    <div className="space-y-5">
                        {work.timeline.map((entry, index) => (
                            <article key={`${entry.date}-${index}`} className="relative">
                                <span
                                    className="absolute -left-5 sm:-left-6 top-[23px] flex size-2.5 rounded-full bg-primary ring-4 ring-background"
                                    aria-hidden
                                />

                                <Card className='gap-0 py-0 border-border/60 bg-card/40 backdrop-blur-sm'>
                                    <CardContent className="p-4 space-y-2.5">
                                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                                            <h3 className="text-base font-semibold leading-6 tracking-tight text-foreground text-pretty">
                                                {entry.title}
                                            </h3>
                                            <span className="text-xs font-mono text-muted-foreground shrink-0">
                                                {entry.date}
                                            </span>
                                        </div>

                                        <ul className="space-y-1.5 text-sm text-muted-foreground list-disc pl-4 leading-relaxed">
                                            {entry.points.map((point, i) => (
                                                <li key={i}>{point}</li>
                                            ))}
                                        </ul>

                                        {entry.tags && entry.tags.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5 pt-1">
                                                {entry.tags.map((tag) => (
                                                    <Badge
                                                        key={tag}
                                                        variant="secondary"
                                                        className="text-[10px] font-normal px-2 py-0"
                                                    >
                                                        {tag}
                                                    </Badge>
                                                ))}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </article>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    )
}
