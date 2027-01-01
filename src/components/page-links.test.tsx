import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { expect, it, vi } from "vitest";
import { usePathname } from "@/i18n/navigation";
import messages from "../../messages/en.json";
import { PageLinks } from "./page-links";

vi.mock("@/i18n/navigation", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/i18n/navigation")>()),
    usePathname: vi.fn(),
}));

it("announces About as the current page, never its contact or the tools on the home page", () => {
    const links = () => (
        <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
            <PageLinks className="" />
        </NextIntlClientProvider>
    );
    vi.mocked(usePathname).mockReturnValue("/about");
    const { rerender } = render(links());
    expect(screen.getByRole("link", { current: "page" })).toHaveAccessibleName("About");
    vi.mocked(usePathname).mockReturnValue("/");
    rerender(links());
    expect(screen.queryByRole("link", { current: "page" })).toBeNull();
    expect(screen.getByRole("link", { name: "Tools" })).toHaveAttribute("href", "/en#advenia");
    expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/en/about#contact");
});
