import { expect, test } from "../setup/test";
import type { Page } from "@playwright/test";
import pt from "../../../messages/pt-BR.json";

const deployed = process.env.VERCEL === "1";
const events = ["/_vercel/insights/view", "/_vercel/speed-insights/vitals"];

// Run the installed SDKs. Stand in only for Vercel's hosted scripts and collection endpoints.
// Each probe exercises the registered beforeSend even while measurement is off.
async function observe(page: Page) {
    const requests: string[] = [];
    await page.route("**/_vercel/**", async (route) => {
        const path = new URL(route.request().url()).pathname;
        requests.push(path);
        if (!path.endsWith("/script.js")) return route.fulfill({ status: 204 });
        const analytics = path.includes("/insights/");
        const queue = analytics ? "vaq" : "siq";
        await route.fulfill({
            contentType: "application/javascript",
            body: `{
 performance.mark("measurement-ready");
 const filter = window.${queue}?.find(([command])=>command==="beforeSend")?.[1];
 window.addEventListener("probe",({detail})=>{
 if (!filter || filter({url:location.href}) !== null) detail.push(fetch("${events[analytics ? 0 : 1]}",{method:"POST"}));
 });
 }`,
        });
    });
    return async () => {
        await page.evaluate(async () => {
            const detail: Promise<Response>[] = [];
            window.dispatchEvent(new CustomEvent("probe", { detail }));
            await Promise.all(detail);
        });
        return requests.splice(0).sort();
    };
}

for (const blocked of [false, true]) {
    test(`measurement on ${deployed ? "preview" : "local"} with storage ${blocked ? "blocked" : "available"}`, async ({ page }) => {
        if (blocked)
            await page.addInitScript(() => {
                Object.defineProperty(window, "localStorage", {
                    get() {
                        throw new DOMException("Denied", "SecurityError");
                    },
                });
            });
        const probe = await observe(page);
        await page.goto("/pt/privacidade");
        const toggle = page.getByRole("switch");
        await expect(toggle).toBeChecked();
        const started = deployed ? [...events, "/_vercel/insights/script.js", "/_vercel/speed-insights/script.js"].sort() : [];
        if (deployed) await page.waitForFunction(() => performance.getEntriesByName("measurement-ready").length === 2);
        expect(await probe()).toEqual(started);
        await toggle.press("Space");
        await expect(toggle).not.toBeChecked();
        expect(await probe()).toEqual([]);
        await toggle.press("Enter");
        await expect(toggle).toBeChecked();
        expect(await probe()).toEqual(deployed ? events : []);
        if (blocked) return;
        if (deployed) {
            await page.getByRole("banner").getByRole("link", { name: "Sobre" }).click();
            await expect(page).toHaveURL("/pt/sobre");
            await expect(page.locator('script[src="/_vercel/speed-insights/script.js"]')).toHaveAttribute("data-route", "/pt/sobre", {
                timeout: 3000,
            });
            await page.getByRole("contentinfo").getByRole("link", { name: "Privacidade" }).click();
        }
        await toggle.click();
        await page.getByRole("banner").getByRole("link", { name: "Sobre" }).click();
        await expect(page).toHaveURL("/pt/sobre");
        await page.getByRole("contentinfo").getByRole("link", { name: "Privacidade" }).click();
        await expect(toggle).not.toBeChecked();
        expect(await probe()).toEqual([]);
        await page.reload();
        await expect(toggle).not.toBeChecked();
        await page.getByRole("button", { name: pt.Header.language }).click();
        await page.getByRole("menuitemradio", { name: "English" }).click();
        await expect(page).toHaveURL("/en/privacy");
        await expect(toggle).not.toBeChecked();
        expect(await probe()).toEqual([]);
        await toggle.click();
        await expect(toggle).toBeChecked();
        if (deployed) await page.waitForFunction(() => performance.getEntriesByName("measurement-ready").length === 2);
        expect(await probe()).toEqual(started);
    });
}
