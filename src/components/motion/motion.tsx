"use client";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type RefObject } from "react";

/** Without a provider every scene shows its finished state. */
const MotionContext = createContext({ paused: true, toggle: () => {} });

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)");

function subscribe(onChange: () => void) {
    const query = reducedMotion();
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

/**
 * Holds whether the animations are paused. They start paused under reduced motion, and the visitor's choice wins over
 * the device until the page is left or reloaded. globals.css reads that choice from `data-motion` on the document.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
    const reduced = useSyncExternalStore(
        subscribe,
        () => reducedMotion().matches,
        () => false,
    );
    const [choice, setChoice] = useState<"on" | "off">();
    const paused = choice ? choice === "off" : reduced;

    useEffect(() => {
        if (!choice) return;
        document.documentElement.dataset.motion = choice;
        return () => {
            delete document.documentElement.dataset.motion;
        };
    }, [choice]);

    const value = useMemo(() => ({ paused, toggle: () => setChoice(paused ? "on" : "off") }), [paused]);
    return <MotionContext value={value}>{children}</MotionContext>;
}

export const useMotion = () => useContext(MotionContext);

/** Whether a scene should move now: animations are on and the element is on screen. */
export function usePlaying(ref: RefObject<Element | null>, enabled = true) {
    const { paused } = useMotion();
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (!enabled || !ref.current) return;
        const observer = new IntersectionObserver((entries) => setVisible(entries[entries.length - 1].isIntersecting), { threshold: 0.15 });
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, [ref, enabled]);

    return enabled && visible && !paused;
}

/** When each step starts and when the scene starts over, in milliseconds. Keep it outside the component. */
export type Clock = { times: readonly number[]; duration: number };

/**
 * The current step of a scene, as an index of `clock.times`, or `null` for its finished state: on the server, before it
 * is first seen, when animations are paused and when there is no clock. Off screen it stays on its step, and it starts
 * over when seen again.
 */
export function useSteps(ref: RefObject<Element | null>, clock: Clock | null) {
    const { paused } = useMotion();
    const playing = usePlaying(ref, clock !== null);
    const [step, setStep] = useState<number | null>(null);

    // Playing again must not show the step it had when it was paused.
    if ((paused || !clock) && step !== null) setStep(null);

    useEffect(() => {
        if (!clock || !playing) return;
        let timers: number[] = [];
        const play = () => {
            timers = clock.times.map((time, index) => window.setTimeout(() => setStep(index), time));
            timers.push(window.setTimeout(play, clock.duration));
        };
        play();
        return () => timers.forEach((timer) => window.clearTimeout(timer));
    }, [clock, playing]);

    return step;
}
