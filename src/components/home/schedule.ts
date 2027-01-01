import type { Clock } from "@/components/motion/motion";

export const duties = ["welcome", "music", "preaching", "sound", "projection"] as const;

export type Duty = (typeof duties)[number];
export type Status = "confirmed" | "waiting" | "declined";
export type Message = "published" | "replacement" | "accepted" | "ready";

/** Who confirms at each step after the publication. The sound comes last, with a substitute. */
const confirmations: readonly Duty[] = ["music", "welcome", "projection", "preaching"];
const DECLINED = confirmations.length + 1;
const ACCEPTED = DECLINED + 1;

export const scheduleClock: Clock = { times: [0, 1100, 1900, 2700, 3500, 4600, 7200], duration: 11500 };

/** What the example schedule shows at a step of `scheduleClock`, or finished for `null`. */
export function scheduleAt(step: number | null) {
    const now = step ?? ACCEPTED;
    const replaced = now >= ACCEPTED;
    const confirmed = new Set(confirmations.slice(0, now));
    if (replaced) confirmed.add("sound");

    const rows = duties.map((duty) => {
        const status: Status = confirmed.has(duty) ? "confirmed" : duty === "sound" && now === DECLINED ? "declined" : "waiting";
        const person: "person" | "substitute" = duty === "sound" && replaced ? "substitute" : "person";
        return { duty, person, status };
    });

    let message: Message = "published";
    if (step === null) message = "ready";
    else if (replaced) message = "accepted";
    else if (now === DECLINED) message = "replacement";

    return { rows, confirmed: confirmed.size, message };
}
