"use client";

import {
    AudioLinesIcon,
    BellIcon,
    BookOpenIcon,
    CheckIcon,
    DoorOpenIcon,
    MonitorIcon,
    MusicIcon,
    TriangleAlertIcon,
    type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import { useSteps } from "@/components/motion/motion";
import { cn } from "@/lib/utils";
import { scheduleAt, scheduleClock, type Duty, type Message, type Status } from "./schedule";

const dutyIcons: Record<Duty, LucideIcon> = {
    welcome: DoorOpenIcon,
    music: MusicIcon,
    preaching: BookOpenIcon,
    sound: AudioLinesIcon,
    projection: MonitorIcon,
};
const messageIcons: Record<Message, LucideIcon> = {
    published: BellIcon,
    replacement: TriangleAlertIcon,
    accepted: CheckIcon,
    ready: CheckIcon,
};
const statusColors: Record<Status, string> = {
    confirmed: "bg-success-soft text-success",
    waiting: "bg-warning-soft text-warning",
    declined: "bg-danger-soft text-danger",
};
const pill = "rounded-full px-2.25 py-1 text-[0.8125rem] font-semibold whitespace-nowrap sm:px-2.75 sm:text-sm";

const states = [null, ...scheduleClock.times.keys()].map(scheduleAt);

type SteadyTextProps = { text: string; all: string[]; className?: string; color?: string };

/**
 * Text that changes without moving what is around it: it takes the space of the largest text of `all`. The others exist
 * only in CSS, so search engines and screen readers find just the current one.
 */
function SteadyText({ text, all, className, color }: SteadyTextProps) {
    return (
        <span className="grid">
            {[...new Set(all)].map((other) => (
                <span
                    key={other}
                    aria-hidden
                    data-text={other}
                    className={cn("invisible col-start-1 row-start-1 before:content-[attr(data-text)]", className)}
                />
            ))}
            <span className={cn("col-start-1 row-start-1 self-center justify-self-start", className, color)}>{text}</span>
        </span>
    );
}

/** A schedule that loses a volunteer and recovers. Nothing in it is a live region: it replays without being announced. */
export function ScheduleBoard() {
    const t = useTranslations("Advenia.after");
    const ref = useRef<HTMLElement>(null);
    const { rows, confirmed, message } = scheduleAt(useSteps(ref, scheduleClock));
    const MessageIcon = messageIcons[message];
    const count = (number: number) => t("status.count", { number });
    const name = (duty: Duty, person: "person" | "substitute") => (duty === "sound" ? t(`team.sound.${person}`) : t(`team.${duty}.person`));

    return (
        <figure ref={ref} aria-label={t("schedule")} className="rounded-[1.375rem] border bg-surface-raised px-4 py-4.5 shadow-lg sm:p-6">
            <div className="mb-3 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                    <p className="text-[1.4375rem] leading-tight font-bold">{t("service")}</p>
                    <p className="text-[0.9375rem] leading-snug text-ink-muted">{t("time")}</p>
                </div>
                <SteadyText
                    text={count(confirmed)}
                    all={states.map((state) => count(state.confirmed))}
                    className={cn(pill, "tabular-nums")}
                    color={statusColors[confirmed === rows.length ? "confirmed" : "waiting"]}
                />
            </div>
            <ul>
                {rows.map(({ duty, person, status }, index) => {
                    const Icon = dutyIcons[duty];
                    const own = states.map((state) => state.rows[index]);
                    return (
                        <li
                            key={duty}
                            className={cn(
                                "-mx-2.5 flex flex-wrap items-center gap-2.5 rounded-[0.875rem] px-2.5 py-2.75 transition-colors duration-300 not-first:border-t sm:gap-3.5",
                                status === "declined" && "bg-danger-soft",
                            )}>
                            <span className="grid size-11 shrink-0 place-items-center rounded-[0.75rem] bg-accent-soft text-accent-ink">
                                <Icon aria-hidden className="size-5.5" />
                            </span>
                            <div className="min-w-0 flex-[1_1_5.5rem] leading-[1.3]">
                                <p className="text-[0.9375rem] text-ink-muted">{t(`team.${duty}.role`)}</p>
                                <div className="text-lg leading-[1.3] font-semibold sm:font-bold">
                                    <SteadyText text={name(duty, person)} all={own.map((row) => name(duty, row.person))} />
                                </div>
                            </div>
                            <div className="ml-auto">
                                <SteadyText
                                    text={t(`status.${status}`)}
                                    all={own.map((row) => t(`status.${row.status}`))}
                                    className={cn(pill, "justify-self-end")}
                                    color={statusColors[status]}
                                />
                            </div>
                        </li>
                    );
                })}
            </ul>
            <div className="mt-3 flex min-h-17 items-center gap-2.5 rounded-[0.875rem] bg-accent-soft px-3.5 py-3 text-base leading-[1.35] text-accent-ink">
                <MessageIcon aria-hidden className="size-5.5 shrink-0" />
                <SteadyText text={t(`steps.${message}`)} all={states.map((state) => t(`steps.${state.message}`))} />
            </div>
        </figure>
    );
}
