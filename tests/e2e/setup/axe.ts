import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

/** WCAG 2.2 AA, the level every screen meets. */
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/**
 * Waits until the page is still, then expects no WCAG 2.2 AA violation in the light and dark themes. "Still" means no
 * running animation or transition: axe measures contrast mid-transition otherwise. A failure lists each violation with
 * the HTML of the elements it found, so the message alone shows what to fix. `label` names the scan in it.
 */
export async function expectAccessible(page: Page, label: string) {
    for (const colorScheme of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme });
        await page.waitForFunction(() => document.getAnimations().every(({ playState }) => playState !== "running"));
        // The navigation landmark check is tagged best-practice, outside the WCAG groups.
        const builder = new AxeBuilder({ page }).options({
            runOnly: { type: "tag", values: WCAG_TAGS },
            rules: { "landmark-unique": { enabled: true } },
        });
        const { violations } = await builder.analyze();
        expect(
            violations.map(({ id, impact, nodes }) => `${impact} ${id}: ${nodes.map((node) => node.html).join(" | ")}`),
            `${label} ${colorScheme}`,
        ).toEqual([]);
    }
}
