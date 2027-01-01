import { expect, test } from "../setup/test";
import { languages, routes } from "../setup/pages";

const origin = "https://7source.org";
const image = "/brand/sharing.png";

// Inspect the server HTML before hydration, including on a deployed E2E_BASE_URL.
test.use({ javaScriptEnabled: false });

test("crawlers can reach the sitemap, every translation and the shared image", async ({ page, request }) => {
    const robots = await request.get("/robots.txt", { maxRedirects: 0 });
    expect(robots.status()).toBe(200);
    expect((await robots.text()).trim()).toMatch(/^User-Agent: \*\s+Allow: \/\s+Sitemap: https:\/\/7source\.org\/sitemap\.xml$/i);
    const sitemap = await request.get("/sitemap.xml", { maxRedirects: 0 });
    expect(sitemap.status()).toBe(200);
    const entries = await page.evaluate(
        (xml) => {
            const doc = new DOMParser().parseFromString(xml, "application/xml");
            return Array.from(doc.getElementsByTagName("url"), (entry) => ({
                url: entry.querySelector("loc")?.textContent,
                links: Array.from(entry.getElementsByTagNameNS("http://www.w3.org/1999/xhtml", "link"), (link) => [
                    link.getAttribute("hreflang"),
                    link.getAttribute("href"),
                    link.getAttribute("rel"),
                ]).sort(),
            }));
        },
        await sitemap.text(),
    );
    expect(entries.map((entry) => entry.url).sort()).toEqual(routes.flatMap(([, paths]) => paths.map((path) => origin + path)).sort());
    for (const [, paths] of routes) {
        const links = alternateLinks(paths);
        for (const path of paths) expect(entries).toContainEqual({ url: origin + path, links });
    }
    const response = await request.get(image, { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("image/png");
    const size = await page.evaluate(
        async (bytes) => {
            const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)]));
            return [bitmap.width, bitmap.height];
        },
        Array.from(await response.body()),
    );
    expect(size).toEqual([1200, 630]);
});

function alternateLinks(paths: readonly string[]) {
    return [
        ...languages.map(([code], index) => [code, origin + paths[index], "alternate"]),
        ["x-default", origin + paths[0], "alternate"],
    ].sort();
}

for (const [key, paths, types] of routes) {
    for (const [index, [, locale, messages]] of languages.entries()) {
        const path = paths[index];
        const canonical = origin + path;

        test(`search and sharing for ${canonical}`, async ({ page, baseURL }) => {
            const response = await page.goto(path || "/", { waitUntil: "domcontentloaded" });
            expect(response?.status()).toBe(200);
            expect(response?.request().redirectedFrom()).toBeNull();
            const headers = response!.headers();
            if (new URL(baseURL!).origin === origin) expect(headers["x-robots-tag"]).toBeUndefined();
            else expect(headers["x-robots-tag"]).toMatch(/\bnoindex\b/i);
            const linkHeader = headers.link ?? "";
            expect(linkHeader).not.toMatch(/hreflang|rel="?canonical/i);
            for (const [, target] of linkHeader.matchAll(/<([^>]+)>/g)) {
                expect(new URL(target, canonical).origin).toBe(origin);
            }
            await expect(page.locator('meta[name="robots"][content*="noindex" i]')).toHaveCount(0);
            await expect(page.locator("html")).toHaveAttribute("lang", locale);
            const { title, description } = messages[key];
            await expect(page).toHaveTitle(title);
            await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
            const links = await page
                .locator("link[hreflang]")
                .evaluateAll((items) =>
                    items.map((link) => [link.getAttribute("hreflang"), link.getAttribute("href"), link.getAttribute("rel")]).sort(),
                );
            expect(links).toEqual(alternateLinks(paths));
            const tags = {
                description,
                "og:title": title,
                "og:description": description,
                "og:url": canonical,
                "og:image": origin + image,
                "og:image:width": "1200",
                "og:image:height": "630",
                "og:image:alt": messages.Sharing.alt,
                "twitter:card": "summary_large_image",
                "twitter:title": title,
                "twitter:description": description,
                "twitter:image": origin + image,
                "twitter:image:alt": messages.Sharing.alt,
            };
            for (const [name, content] of Object.entries(tags)) {
                const attr = name.startsWith("og:") ? "property" : "name";
                await expect(page.locator(`meta[${attr}="${name}"]`)).toHaveAttribute("content", content);
            }
            const scripts = await page.locator('script[type="application/ld+json"]').allTextContents();
            const data = scripts.map((value) => JSON.parse(value));
            expect(data.map((item) => item["@type"])).toEqual(types);
            expect(scripts.join("")).not.toContain(messages.Footer.ministry);
            for (const item of data) {
                expect(item["@context"]).toBe("https://schema.org");
                expect(new URL(item.url).href).toBe(new URL(canonical).href);
            }
            for (const url of scripts.join("").matchAll(/https?:\/\/[^"\s]+/g)) {
                expect([origin, "https://schema.org"]).toContain(new URL(url[0]).origin);
            }
        });
    }
}
