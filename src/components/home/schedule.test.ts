import { expect, it } from "vitest";
import { scheduleAt, scheduleClock } from "./schedule";

/** The board in one line: confirmed count, message, then each duty's status and, for the sound, who is on it. */
function board(step: number | null) {
    const { rows, confirmed, message } = scheduleAt(step);
    const marks = { confirmed: "+", waiting: "?", declined: "x" };
    const sound = rows.find(({ duty }) => duty === "sound");
    return `${confirmed} ${message} ${rows.map(({ duty, status }) => duty + marks[status]).join(" ")} ${sound?.person}`;
}

it("starts with the schedule published and nobody confirmed", () => {
    expect(board(0)).toBe("0 published welcome? music? preaching? sound? projection? person");
});

it("confirms one person at a time, all but the sound", () => {
    expect([1, 2, 3, 4].map(board)).toEqual([
        "1 published welcome? music+ preaching? sound? projection? person",
        "2 published welcome+ music+ preaching? sound? projection? person",
        "3 published welcome+ music+ preaching? sound? projection+ person",
        "4 published welcome+ music+ preaching+ sound? projection+ person",
    ]);
});

it("recovers from the absence with a substitute", () => {
    expect([5, 6].map(board)).toEqual([
        "4 replacement welcome+ music+ preaching+ soundx projection+ person",
        "5 accepted welcome+ music+ preaching+ sound+ projection+ substitute",
    ]);
});

it("is ready, with the substitute, when it is not playing", () => {
    expect(board(null)).toBe("5 ready welcome+ music+ preaching+ sound+ projection+ substitute");
});

it("has a time for each step, and the last one stays before it starts over", () => {
    expect(scheduleClock.times).toHaveLength(7);
    expect(board(scheduleClock.times.length - 1)).toContain("accepted");
    expect(scheduleClock.duration).toBeGreaterThan(scheduleClock.times[6]);
});
