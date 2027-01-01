import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { Providers } from "./providers";
import { ThemeToggle } from "./theme-toggle";

afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
});

it("toggles from the device theme and back with one button", async () => {
    const listeners = { addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() };
    vi.stubGlobal("matchMedia", () => ({ matches: true, ...listeners }));
    const user = userEvent.setup();
    render(
        <Providers>
            <ThemeToggle label="Theme" />
        </Providers>,
    );
    const button = screen.getByRole("button", { name: "Theme" });
    expect(button).toHaveAttribute("aria-pressed", "true");
    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "false");
    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
});
