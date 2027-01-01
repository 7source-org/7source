import { expect, it } from "vitest";
import { pageAddresses } from "./metadata";

it("gives each page one canonical address and its translations", () => {
    expect(pageAddresses("es-419", "/about")).toEqual({
        canonical: "https://7source.org/es/acerca-de",
        languages: {
            "pt-BR": "https://7source.org/sobre",
            en: "https://7source.org/en/about",
            es: "https://7source.org/es/acerca-de",
            "x-default": "https://7source.org/sobre",
        },
    });
    expect(pageAddresses("pt-BR", "/").canonical).toBe("https://7source.org");
});
