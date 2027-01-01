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

export function Measurement() {
    const enabled = useSyncExternalStore(subscribe, allowed, () => false);
    const [started, setStarted] = useState(false);
    if (enabled && !started) setStarted(true);
    return started ? <MeasurementTools beforeSend={beforeSend} /> : null;
}

export function MeasurementSwitch({ label, on, off }: { label: string; on: string; off: string }) {
    const enabled = useSyncExternalStore(subscribe, allowed, () => false);
    return (
        <button
            type="button"
            role="switch"
            aria-checked={enabled}
            aria-label={label}
            onClick={() => choose(!enabled)}
            className="group flex cursor-pointer items-center gap-4 self-start rounded-md text-left hover:text-link focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
            <span aria-hidden="true" className="w-14 shrink-0 rounded-full bg-ink-muted p-1 group-aria-checked:bg-accent-ink">
                <span className="block size-6 rounded-full bg-surface-base group-aria-checked:translate-x-6" />
            </span>
            <span>
                <strong className="block">{label}</strong>
                <span className="block text-base">{enabled ? on : off}</span>
            </span>
        </button>
    );
}
