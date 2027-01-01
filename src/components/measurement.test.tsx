import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import { MeasurementLabel, MeasurementSwitch } from "./measurement";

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

it("changes every label together with the switch", async () => {
    const user = userEvent.setup();
    render(
        <>
            <MeasurementSwitch label="Measure" on="On here" off="Off here" />
            <MeasurementLabel on="On" off="Off" />
            <MeasurementLabel on="On" off="Off" />
        </>,
    );
    expect(screen.getAllByText("On")).toHaveLength(2);
    await user.click(screen.getByRole("switch"));
    expect(screen.queryByText("On")).not.toBeInTheDocument();
    expect(screen.getAllByText("Off")).toHaveLength(2);
    await user.click(screen.getByRole("switch"));
    expect(screen.getAllByText("On")).toHaveLength(2);
});

it("states no choice before the browser can read it", () => {
    document.body.innerHTML = renderToString(
        <>
            <MeasurementSwitch label="Measure" on="On" off="Off" />
            <MeasurementLabel on="On" off="Off" />
        </>,
    );
    expect(screen.queryByText(/^(On|Off)$/)).not.toBeInTheDocument();
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Measure" })).toBeDisabled();
});
