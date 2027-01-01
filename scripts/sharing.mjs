// Draws the image of shared links, public/brand/sharing.png: the pixel tree over the 7Source logo, in the light theme.
// Run it again after the tree, the logo or the colors change: node scripts/sharing.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { readDrawing } from "../src/components/pixels/figures.ts";

const IMAGE = { width: 1200, height: 630 };
const PIXEL = 12;
const LOGO_WIDTH = 528;
const GAP = 36;

const file = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const theme = readFileSync(file("src/app/theme.css"), "utf8");

/** The first value of a token is the one of the light theme. */
function color(token) {
    const value = theme.match(new RegExp(`--${token}:\\s*(#[0-9a-f]{6});`))?.[1];
    if (!value) throw new Error(`theme.css has no color for --${token}`);
    return value;
}

const { columns, rows, cells } = readDrawing("tree", 30);
const logo = await sharp(file("public/brand/7source-horizontal-color.svg"), { density: 144 })
    .resize({ width: LOGO_WIDTH })
    .png()
    .toBuffer();
const { height: logoHeight } = await sharp(logo).metadata();

// Centers what is painted: the board of the tree has empty cells around it.
const first = Math.min(...cells.map(({ y }) => y));
const treeHeight = (rows - first) * PIXEL;
const top = Math.round((IMAGE.height - treeHeight - GAP - logoHeight) / 2);
const left = (IMAGE.width - columns * PIXEL) / 2;

const pixels = cells.map(({ x, y, tone }) => {
    const side = PIXEL * 0.86;
    const inset = PIXEL * 0.07;
    return `<rect x="${left + x * PIXEL + inset}" y="${top + (y - first) * PIXEL + inset}" width="${side}" height="${side}" rx="${PIXEL * 0.2}" fill="${color(`px${tone}`)}"/>`;
});
const tree = `<svg xmlns="http://www.w3.org/2000/svg" width="${IMAGE.width}" height="${IMAGE.height}">${pixels.join("")}</svg>`;

const { size } = await sharp({ create: { ...IMAGE, channels: 3, background: color("surface-tint") } })
    .composite([
        { input: Buffer.from(tree) },
        { input: logo, left: Math.round((IMAGE.width - LOGO_WIDTH) / 2), top: top + treeHeight + GAP },
    ])
    .png({ palette: true, colors: 128, effort: 10, compressionLevel: 9 })
    .toFile(file("public/brand/sharing.png"));
console.log(`sharing.png ${Math.round(size / 1024)} KB`);
