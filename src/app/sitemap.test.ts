import { expect, test } from "vitest";
import sitemap from "./sitemap";

test("lists the three pages in the three languages, each entry with all its translations", () => {
    const pages = sitemap();
    expect(pages.map(({ url }) => url).sort()).toEqual([
        "https://7source.org/en",
        "https://7source.org/en/about",
        "https://7source.org/en/privacy",
        "https://7source.org/es",
        "https://7source.org/es/acerca-de",
        "https://7source.org/es/privacidad",
        "https://7source.org/pt",
        "https://7source.org/pt/privacidade",
        "https://7source.org/pt/sobre",
    ]);
    const languages = {
        "pt-BR": "https://7source.org/pt/privacidade",
        en: "https://7source.org/en/privacy",
        es: "https://7source.org/es/privacidad",
        "x-default": "https://7source.org/en/privacy",
    };
    for (const url of new Set(Object.values(languages))) expect(pages).toContainEqual({ url, alternates: { languages } });
});
