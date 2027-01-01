import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { MeasurementSwitch } from "./measurement";

it("retains a keyboard opt-out when revisiting Privacy", async () => {
    const user = userEvent.setup();
    const control = <MeasurementSwitch label="Measure" on="On" off="Off" />;
    const { unmount } = render(control);
    const toggle = screen.getByRole("switch", { name: "Measure", checked: true });
    toggle.focus();
    await user.keyboard(" ");
    unmount();
    render(control);
    await user.click(screen.getByRole("switch", { name: "Measure", checked: false }));
    expect(screen.getByRole("switch")).toBeChecked();
});
