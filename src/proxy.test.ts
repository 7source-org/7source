import { expect, test } from "vitest";
import { config } from "./proxy";

const localized = new RegExp(`^${config.matcher}$`);

test.each(["/", "/sobre", "/en/about", "/es/antiguo.html", "/v1.2", "/apito", "/api-antiga", "/materiais/foto.png/mais"])(
    "%s gets its language from the address",
    (path) => {
        expect(path).toMatch(localized);
    },
);

test.each([
    "/brand/sharing.png",
    "/team/person.jpg",
    "/magazine/en/cover.webp",
    "/brand/7source-horizontal-color.svg",
    "/favicon.ico",
    "/robots.txt",
    "/sitemap.xml",
    "/site.webmanifest",
    "/_next/static/chunk.js",
    "/_vercel/insights/view",
    "/api/status",
])("%s is served as it is", (path) => {
    expect(path).not.toMatch(localized);
});
