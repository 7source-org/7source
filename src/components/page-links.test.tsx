import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { expect, it, vi } from "vitest";
import { usePathname } from "@/i18n/navigation";
import messages from "../../messages/en.json";
import { PageLinks } from "./page-links";

vi.mock("@/i18n/navigation", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/i18n/navigation")>()),
    usePathname: vi.fn(),
}));

const links = () => (
    <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
        <PageLinks className="" />
    </NextIntlClientProvider>
);

it("announces About as the current page, never its contact or the tools on the home page", () => {
    vi.mocked(usePathname).mockReturnValue("/about");
    const { rerender } = render(links());
    expect(screen.getByRole("link", { current: "page" })).toHaveAccessibleName("About");
    vi.mocked(usePathname).mockReturnValue("/");
    rerender(links());
    expect(screen.queryByRole("link", { current: "page" })).toBeNull();
    expect(screen.getByRole("link", { name: "Tools" })).toHaveAttribute("href", "/en#advenia");
    expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/en/about#contact");
});

it("scrolls to the section already in the address, except when the click opens another tab or window", () => {
    vi.mocked(usePathname).mockReturnValue("/about");
    history.replaceState(null, "", "/en/about#contact");
    render(links());
    const section = document.createElement("h2");
    section.id = "contact";
    section.scrollIntoView = vi.fn();
    document.body.append(section);

    const click = (keys: MouseEventInit) => {
        const link = screen.getByRole("link", { name: "Contact" });
        const event = createEvent.click(link, keys);
        // jsdom cannot follow the link
        event.preventDefault();
        fireEvent(link, event);
    };
    for (const key of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) click({ [key]: true });
    expect(section.scrollIntoView).not.toHaveBeenCalled();
    click({});
    expect(section.scrollIntoView).toHaveBeenCalledOnce();
    section.remove();
});
