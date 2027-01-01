import { act, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import messages from "../../../messages/en.json";
import { MotionProvider } from "@/components/motion/motion";
import { PauseButton } from "@/components/motion/pause-button";
import { Magazine } from "./magazine";

const pages = ["Cover", "Crossword", "Word search"].map((button) => ({ src: `/${button}.webp`, alt: `${button} page`, button }));
const found = [0, 50, 100, 150].map((y) => ({ x: 0, y, width: 100, height: 30 }));

let show: () => void;

beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    vi.stubGlobal(
        "IntersectionObserver",
        class {
            constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
                show = () => act(() => callback([{ isIntersecting: true }]));
            }
            observe() {}
            disconnect() {}
        },
    );
    render(
        <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
            <MotionProvider>
                <Magazine size={{ width: 740, height: 1050 }} pages={pages} found={found} label="Pages" />
                <PauseButton />
            </MotionProvider>
        </NextIntlClientProvider>,
    );
    show();
    wait(0);
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const press = (name: string) => act(() => screen.getByRole("button", { name }).click());
const circles = () =>
    [...document.querySelectorAll('[viewBox="0 0 740 1050"] rect')].filter((circle) => !circle.classList.contains("opacity-0")).length;

/** The page people see and the button pressed: always the same one. */
const openPage = () => {
    const [pressed, ...others] = screen.getAllByRole("button", { pressed: true });
    expect(others).toEqual([]);
    expect(screen.getByRole("img")).toHaveAccessibleName(`${pressed.textContent} page`);
    return pressed.textContent;
};

it("turns the pages, circles the words one by one and starts over", () => {
    expect([openPage(), circles()]).toEqual(["Cover", 0]);
    wait(3200);
    expect(openPage()).toBe("Crossword");
    wait(3400);
    expect([openPage(), circles()]).toEqual(["Word search", 0]);
    wait(1000);
    expect(circles()).toBe(1);
    wait(2400);
    expect([openPage(), circles()]).toEqual(["Word search", 4]);
    wait(2700);
    expect([openPage(), circles()]).toEqual(["Cover", 0]);
});

it("keeps the page chosen by its button open, with every circle", () => {
    press("Word search");
    expect([openPage(), circles()]).toEqual(["Word search", 4]);
    wait(20_000);
    expect(openPage()).toBe("Word search");
    press("Crossword");
    expect(openPage()).toBe("Crossword");
});

it("shows every circle while the animations are paused, and the buttons still turn the pages", () => {
    press("Pause animations");
    expect([openPage(), circles()]).toEqual(["Cover", 4]);
    press("Word search");
    expect([openPage(), circles()]).toEqual(["Word search", 4]);
});
