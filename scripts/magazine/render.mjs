// Draws the pages of the example magazine into public/magazine/<locale>/, at twice the size of a page.
// Needs the agent-browser CLI and internet access for the fonts: node scripts/magazine/render.mjs
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { PAGE, PUZZLES } from "../../src/components/magazine/puzzles.ts";
import { pageHtml, pageNames } from "./pages.mjs";

const output = fileURLToPath(new URL("../../public/magazine/", import.meta.url));
const work = mkdtempSync(join(tmpdir(), "magazine-"));
const browser = (...args) =>
    execFileSync("agent-browser", ["--session", "magazine", "--allow-file-access", ...args], { encoding: "utf8", timeout: 60_000 });

// What a screenshot would hide: a font that did not load, or text that does not fit
const CHECK = `(async () => {
    await document.fonts.ready;
    const problems = ['24px "Lilita One"', "800 24px Nunito"].filter((font) => ![...document.fonts].some((face) => face.status === "loaded" && font.includes(face.family.replaceAll('"', ""))));
    const text = document.createRange();
    for (const element of document.querySelectorAll("h1 span, h2, .tag, .edition, .seal p, .appeal, .clues, .words")) {
        text.selectNodeContents(element);
        const { left, right, top, bottom } = text.getBoundingClientRect();
        if (left < 24 || right > ${PAGE.width - 24} || top < 24 || bottom > ${PAGE.height - 24}) problems.push(element.textContent);
    }
    const grid = [...document.querySelectorAll(".square")].map((square) => square.getBoundingClientRect().bottom);
    if (grid.length && Math.max(...grid) > document.querySelector(".clues").getBoundingClientRect().top) problems.push("clues over the grid");
    return problems.join(", ") || "ok";
})()`;

try {
    for (const locale of Object.keys(PUZZLES)) {
        mkdirSync(join(output, locale), { recursive: true });
        for (const name of pageNames) {
            const html = join(work, `${locale}-${name}.html`);
            const picture = join(work, `${locale}-${name}.png`);
            writeFileSync(html, pageHtml(locale, name));
            browser("open", `file://${html}`);
            browser("set", "viewport", String(PAGE.width), String(PAGE.height), "2");
            const result = browser("eval", CHECK).trim();
            if (result !== '"ok"') throw new Error(`${locale} ${name}: ${result}`);
            browser("screenshot", picture);
            const { size } = await sharp(picture)
                .webp({ lossless: true, effort: 6 })
                .toFile(join(output, locale, `${name}.webp`));
            console.log(locale, name, `${Math.round(size / 1024)} KB`);
        }
    }
} finally {
    browser("close");
    rmSync(work, { recursive: true });
}
