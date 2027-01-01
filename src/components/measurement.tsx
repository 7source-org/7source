"use client";

import { useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";

const MeasurementTools = dynamic(() => import("./measurement-tools"));

const key = "7source:measurement";
let temporaryChoice: boolean | undefined;

function allowed() {
    if (temporaryChoice !== undefined) return temporaryChoice;
    try {
        return localStorage.getItem(key) !== "off";
    } catch {
        return true;
    }
}

function choose(enabled: boolean) {
    try {
        localStorage.setItem(key, enabled ? "on" : "off");
        temporaryChoice = undefined;
    } catch {
        temporaryChoice = enabled;
    }
    window.dispatchEvent(new Event(key));
}

function subscribe(update: () => void) {
    window.addEventListener(key, update);
    window.addEventListener("storage", update);
    window.addEventListener("pageshow", update);
    return () => {
        window.removeEventListener(key, update);
        window.removeEventListener("storage", update);
        window.removeEventListener("pageshow", update);
    };
}

// Keep the SDKs mounted after activation so Speed Insights continues updating its route.
// Scripts outlive React components, so both SDKs consult the current choice on every send.
function beforeSend<T>(event: T) {
    return allowed() ? event : null;
}

/** The visitor's choice, or undefined while the server's HTML, which cannot know it, is on screen. */
function useMeasurementChoice() {
    return useSyncExternalStore(subscribe, allowed, () => undefined);
}

export function Measurement() {
    const enabled = useMeasurementChoice();
    const [started, setStarted] = useState(false);
    if (enabled && !started) setStarted(true);
    return started ? <MeasurementTools beforeSend={beforeSend} /> : null;
}

export function MeasurementSwitch({ label, on, off }: { label: string; on: string; off: string }) {
    const enabled = useMeasurementChoice();
    const known = enabled !== undefined;
    return (
        <button
            type="button"
            role={known ? "switch" : undefined}
            aria-checked={enabled}
            aria-label={label}
            disabled={!known}
            onClick={() => choose(!enabled)}
            className="group flex min-h-19 w-full cursor-pointer items-center gap-4.5 rounded-[18px] bg-surface-tint px-5 py-4 text-left">
            <span aria-hidden="true" className="h-8.5 w-15 shrink-0">
                {known && (
                    <span className="block rounded-full bg-border-strong p-1 transition-colors duration-200 group-aria-checked:bg-primary">
                        <span className="block size-6.5 rounded-full bg-on-primary transition-transform duration-200 group-aria-checked:translate-x-6.5" />
                    </span>
                )}
            </span>
            <span>
                <strong className="block text-[1.1875rem] leading-[1.3]">{label}</strong>
                <span className="block min-h-lh text-[0.9375rem] leading-[1.8] text-ink-muted">{known && (enabled ? on : off)}</span>
            </span>
        </button>
    );
}

/** Says beside a measurement whether the visitor's choice has it on. */
export function MeasurementLabel({ on, off }: { on: string; off: string }) {
    const enabled = useMeasurementChoice();
    return (
        <span
            data-on={enabled || undefined}
            className="mt-2 block min-h-[calc(1lh+10px)] w-fit rounded-full bg-border px-[11px] py-[5px] text-sm leading-[1.45] font-medium text-ink empty:invisible data-on:bg-success-soft data-on:text-success">
            {enabled === undefined ? null : enabled ? on : off}
        </span>
    );
}
