import { act, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { useRef, useState } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import messages from "../../../messages/en.json";
import { MotionProvider, useSteps } from "./motion";
import { PauseButton } from "./pause-button";

const clock = { times: [0, 1000, 2500], duration: 4000 };

function Scene() {
    const ref = useRef<HTMLParagraphElement>(null);
    return <p ref={ref}>{useSteps(ref, clock) ?? "finished"}</p>;
}

/** Two pages with a scene each, under the same provider. */
function Pages() {
    const [page, setPage] = useState(1);
    return (
        <>
            <Scene key={page} />
            <button aria-label="Next page" onClick={() => setPage(page + 1)} />
        </>
    );
}

let show: (visible: boolean) => void;

function renderScene({ reducedMotion = false } = {}) {
    vi.stubGlobal("matchMedia", () => ({ matches: reducedMotion, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    render(
        <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
            <MotionProvider>
                <Pages />
                <PauseButton />
            </MotionProvider>
        </NextIntlClientProvider>,
    );
}

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const press = (name: string) => act(() => screen.getByRole("button", { name }).click());
const step = () => screen.getByRole("paragraph").textContent;

beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal(
        "IntersectionObserver",
        class {
            constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
                show = (isIntersecting) => act(() => callback([{ isIntersecting }]));
            }
            observe() {}
            disconnect() {}
        },
    );
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

it("plays the steps in time and starts over, only while visible", () => {
    renderScene();
    wait(5000);
    expect(step()).toBe("finished");
    show(true);
    wait(0);
    expect(step()).toBe("0");
    wait(1000);
    expect(step()).toBe("1");
    wait(1500);
    expect(step()).toBe("2");
    wait(1501);
    expect(step()).toBe("0");
    show(false);
    wait(3000);
    expect(step()).toBe("0");
    show(true);
    wait(1000);
    expect(step()).toBe("1");
});

it("shows the finished state when paused and plays from the start after that", () => {
    renderScene();
    show(true);
    wait(1000);
    press("Pause animations");
    expect(step()).toBe("finished");
    wait(5000);
    expect(step()).toBe("finished");
    press("Play animations");
    expect(step()).toBe("finished");
    wait(0);
    expect(step()).toBe("0");
});

it("stays paused on the next page and plays from the start there", () => {
    renderScene();
    show(true);
    wait(1000);
    press("Pause animations");
    press("Next page");
    show(true);
    wait(5000);
    expect(step()).toBe("finished");
    press("Play animations");
    expect(step()).toBe("finished");
    wait(0);
    expect(step()).toBe("0");
});

it("starts finished under reduced motion, and the button still plays it", () => {
    renderScene({ reducedMotion: true });
    show(true);
    wait(5000);
    expect(step()).toBe("finished");
    press("Play animations");
    wait(1000);
    expect(step()).toBe("1");
});
