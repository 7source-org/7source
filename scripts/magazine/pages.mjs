// The three pages of the example magazine as HTML, drawn by hand. render.mjs turns them into images.
import { gridLetters, LETTERS, PAGE, PUZZLES } from "../../src/components/magazine/puzzles.ts";

const TEXTS = {
    en: {
        cover: {
            edition: "1st edition",
            title: ["Bible", "Puzzles"],
            sizes: [140, 150],
            seal: ["Crosswords,", "word searches", "and more!"],
            appeal: "By buying this magazine, you help renovate the children’s room.",
            church: "Hope Central Church",
        },
        crossword: { tag: "Crossword", title: "Jonah and the<br>big fish", across: "Across", down: "Down" },
        wordSearch: { tag: "Word search", title: "The parable of<br>the sower" },
    },
    "pt-BR": {
        cover: {
            edition: "1ª edição",
            title: ["Passatempos", "da Bíblia"],
            sizes: [124, 150],
            seal: ["Cruzadas,", "caça-palavras", "e mais!"],
            appeal: "Comprando esta revista, você ajuda a reformar a sala das crianças.",
            church: "Igreja Esperança Central",
        },
        crossword: { tag: "Cruzada", title: "Jonas e o<br>grande peixe", across: "Horizontais", down: "Verticais" },
        wordSearch: { tag: "Caça-palavras", title: "A parábola do<br>semeador" },
    },
    "es-419": {
        cover: {
            edition: "1.ª edición",
            title: ["Pasatiempos", "de la Biblia"],
            sizes: [124, 124],
            seal: ["¡Crucigramas,", "sopas de letras", "y más!"],
            appeal: "Al comprar esta revista, ayudas a reformar la sala de los niños.",
            church: "Iglesia Esperanza Central",
        },
        crossword: { tag: "Crucigrama", title: "Jonás y<br>el gran pez", across: "Horizontales", down: "Verticales" },
        wordSearch: { tag: "Sopa de letras", title: "La parábola del<br>sembrador" },
    },
};

const CSS = `
* { box-sizing: border-box; margin: 0; padding: 0 }
body { width: ${PAGE.width}px; height: ${PAGE.height}px; overflow: hidden; position: relative; font: 700 19px/1.35 Nunito; color: #14304f }
svg { display: block }
.page { position: absolute; inset: 0 }
h1, h2 { font-family: "Lilita One"; font-weight: 400; line-height: .92 }
h1 { position: absolute; top: 96px; left: 0; right: 0; text-align: center; letter-spacing: -1px; white-space: nowrap }
h1 span { display: block }
h1 span + span { color: #e9503a }
.edition { position: absolute; top: 36px; left: 50%; transform: translateX(-50%); background: #14304f; color: #fff; border-radius: 99px; padding: 8px 24px; font-weight: 800 }
.appeal { position: absolute; left: 36px; right: 36px; bottom: 34px; background: #fff6ea; border-radius: 24px; padding: 18px 28px; text-align: center; font-size: 21px; font-weight: 800; text-wrap: balance }
.appeal small { display: block; font-size: 17px; font-weight: 700; color: #0d7387 }
.seal { position: absolute; right: 30px; top: 410px; width: 150px; height: 150px; transform: rotate(10deg) }
.seal p { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; color: #fff; font: 400 18.5px/1.1 "Lilita One" }
.head { position: absolute; top: 0; left: 0; right: 0; height: 236px; overflow: hidden }
.head svg { position: absolute; inset: 0 }
.head div { position: absolute; left: 48px; top: 42px; color: #fff }
h2 { font-size: 56px; white-space: nowrap }
.tag { display: inline-block; background: #fff; border-radius: 99px; padding: 5px 18px; font-size: 17px; font-weight: 900; margin-bottom: 14px }
.number { position: absolute; bottom: 26px; width: 48px; height: 48px; border-radius: 50%; display: grid; place-items: center; color: #fff; font: 400 22px "Lilita One" }
.square { position: absolute; background: #fff; border: 2.5px solid #14304f; border-radius: 7px }
.square.solved { background: #fff6ea }
.square i { position: absolute; left: 4px; top: 0; font: 900 11px Nunito; color: #e9503a }
.square b { position: absolute; inset: 0; display: grid; place-items: center; font: 400 24px "Lilita One"; color: #0d7387; padding: 7px 0 0 5px }
.clues { position: absolute; left: 48px; right: 48px; bottom: 88px; display: grid; grid-template-columns: 1fr 1fr; gap: 20px }
.clues div { background: #fff; border-radius: 20px; padding: 18px 20px }
.clues h3 { font: 400 23px "Lilita One"; color: #0d7387; margin-bottom: 8px }
.clues p { display: flex; gap: 10px; font-size: 17px; line-height: 1.3; margin-top: 7px }
.clues b { flex: none; width: 24px; height: 24px; border-radius: 50%; background: #e9503a; color: #fff; font-size: 14px; display: grid; place-items: center }
.letters { position: absolute; left: ${LETTERS.left - 19}px; top: ${LETTERS.top - 19}px; width: 584px; height: 584px; background: #fff; border-radius: 28px; padding: 19px; display: grid; grid-template-columns: repeat(13, ${LETTERS.size}px); grid-auto-rows: ${LETTERS.size}px }
.letters span { display: grid; place-items: center; font-size: 25px; font-weight: 800 }
.words { position: absolute; left: 78px; right: 78px; top: 872px; display: flex; flex-wrap: wrap; gap: 8px; justify-content: center }
.words span { background: #fff; border-radius: 99px; padding: 5px 15px; font-size: 17px; font-weight: 800; color: #1d5b3c }
`;

const wave = (y, height, color, shift = 0) => {
    let path = `M-80 ${y}`;
    for (let x = -80 + shift; x < 840; x += 92) path += `q23 ${-height} 46 0t46 0`;
    return `<path d="${path}V1060H-80Z" fill="${color}"/>`;
};

const SCALES = [
    [330, 672],
    [380, 690],
    [430, 672],
    [480, 694],
    [355, 730],
    [405, 738],
    [455, 730],
    [505, 738],
];
const scale = ([x, y]) => `<path d="M${x} ${y}q22 16 0 34" stroke="#2f6a94" stroke-width="7" stroke-linecap="round" fill="none"/>`;

const bigFish = (transform) => `<g transform="${transform}">
<path d="M330 628C380 560 460 556 500 590 470 606 462 636 468 668Z" fill="#e9503a"/>
<path d="M570 742C620 712 640 660 694 634 682 700 682 776 704 846 646 830 620 786 570 756Z" fill="#e9503a"/>
<path d="M612 740C640 716 656 690 678 676M616 752C646 768 664 792 684 812" stroke="#ff9c7e" stroke-width="7" stroke-linecap="round" fill="none"/>
<path d="M96 748C124 650 262 606 396 630 500 648 560 704 598 748 556 812 470 868 340 872 206 874 118 830 96 748Z" fill="#14304f"/>
<path d="M100 766C190 806 320 812 430 792 500 780 556 764 592 755 548 816 464 868 340 872 214 874 126 836 100 766Z" fill="#bfe8df"/>
<path d="M176 802q14 32 40 50M256 812q8 32 28 56M340 812q2 30 12 58M424 800q-2 32 6 54" stroke="#8fcfc6" stroke-width="7" stroke-linecap="round" fill="none"/>
${SCALES.map(scale).join("")}
<path d="M300 760C330 770 372 800 372 846 330 842 296 812 286 776Z" fill="#e9503a"/>
<circle cx="204" cy="706" r="27" fill="#fff"/><circle cx="197" cy="708" r="14" fill="#14304f"/><circle cx="192" cy="702" r="5" fill="#fff"/>
<path d="M98 760C130 774 158 776 186 764" stroke="#14304f" stroke-width="8" stroke-linecap="round" fill="none"/>
<circle cx="238" cy="748" r="13" fill="#e9503a" opacity=".55"/></g>`;

const BOAT = `<path d="M372 404V530" stroke="#14304f" stroke-width="8"/>
<path d="M362 412C318 446 296 484 290 520H362Z" fill="#fff6ea"/><path d="M382 398C436 434 458 476 462 520H382Z" fill="#fff"/>
<path d="M384 448h56l14 34h-70z" fill="#bfe8df"/><path d="M266 530H480C470 572 444 596 408 596H338C300 596 276 572 266 530Z" fill="#14304f"/>
<path d="M272 546H475" stroke="#e9503a" stroke-width="9"/><path d="M372 402l34-12-34-14z" fill="#14304f"/>`;

const bubbles = (list) =>
    list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#bfe8df" stroke-width="4"/>`).join("");

const seaweed = (x, y, h, color) =>
    `<path d="M${x} ${y}c-26-${h * 0.25} 22-${h * 0.45} 0-${h * 0.7}s8-${h * 0.25} 4-${h * 0.35}c22 ${h * 0.2} 30 ${h * 0.3} 16 ${h * 0.55}s18 ${h * 0.3} 4 ${h * 0.5}z" fill="${color}"/>`;

const smallFish = (x, y, color, size) => `<g transform="translate(${x} ${y}) scale(${size})">
<path d="M0 0C14-18 42-18 56 0L76-14V14L56 0C42 18 14 18 0 0Z" fill="${color}"/><circle cx="14" cy="-3" r="3.5" fill="#14304f"/></g>`;

const SEAL = Array.from({ length: 32 }, (_, index) => {
    const angle = (index * Math.PI) / 16;
    const radius = index % 2 ? 64 : 74;
    return `${(Math.cos(angle) * radius).toFixed(1)} ${(Math.sin(angle) * radius).toFixed(1)}`;
}).join("L");

const cover = (locale) => {
    const { edition, title, sizes, seal, appeal, church } = TEXTS[locale].cover;
    return `<div class="page" style="background:#ffe0cb"><svg class="page" viewBox="0 0 740 1050">
<circle cx="370" cy="520" r="206" fill="#ffc3a3"/><circle cx="370" cy="520" r="160" fill="#ff9c7e"/>
<path d="M36 452q4-30 34-28 12-28 44-16 30-4 32 22 24 0 24 22z" fill="#fff6ea"/>
${wave(572, 20, "#3fb8b4")}${BOAT}${wave(602, 18, "#1b9aaa", -40)}${wave(640, 16, "#0d7387", -10)}
<path d="M0 930C130 890 250 960 380 930S620 900 740 940V1050H0Z" fill="#0a4f66"/>
${seaweed(70, 960, 210, "#3fb8b4")}${seaweed(112, 970, 140, "#1b9aaa")}${seaweed(668, 960, 150, "#3fb8b4")}
${bigFish("translate(0 46) scale(.93)")}
${bubbles([
    [62, 640, 11],
    [46, 690, 7],
    [84, 600, 0],
    [660, 612, 12],
    [690, 650, 7],
])}
${smallFish(606, 876, "#ff9c7e", 0.9)}${smallFish(96, 872, "#bfe8df", 0.75)}</svg>
<p class="edition">${edition}</p>
<h1>${title.map((line, index) => `<span style="font-size:${sizes[index]}px">${line}</span>`).join("")}</h1>
<div class="seal"><svg viewBox="-75 -75 150 150"><path fill="#14304f" d="M${SEAL}Z"/></svg><p>${seal.join("<br>")}</p></div>
<div class="appeal">${appeal}<small>${church}</small></div></div>`;
};

const SEA = "M0 0H740V196Q690 236 640 206T540 206 440 206 340 206 240 206 140 206 40 206 0 200Z";

const crossword = (locale) => {
    const { grid, places, solved } = PUZZLES[locale].crossword;
    const texts = TEXTS[locale].crossword;
    const size = Math.min(50, 600 / grid[0].length, 396 / grid.length);
    const left = (PAGE.width - grid[0].length * size) / 2;

    const answer = places.find(({ word }) => word === solved);
    const isSolved = (row, column) => {
        const along = answer.direction === "down" ? row - answer.row : column - answer.column;
        const aside = answer.direction === "down" ? column - answer.column : row - answer.row;
        return aside === 0 && along >= 0 && along < gridLetters(solved).length;
    };
    const square = (letter, row, column) => {
        if (letter === ".") return "";
        const start = places.find((place) => place.row === row && place.column === column);
        const shown = isSolved(row, column);
        return `<div class="square${shown ? " solved" : ""}" style="left:${column * size}px;top:${row * size}px;width:${size + 2.5}px;height:${size + 2.5}px">${shown ? `<b>${letter}</b>` : ""}${start ? `<i>${start.number}</i>` : ""}</div>`;
    };
    const clues = (direction) =>
        `<div><h3>${texts[direction]}</h3>${places
            .filter((place) => place.direction === direction)
            .map(({ number, clue }) => `<p><b>${number}</b>${clue}</p>`)
            .join("")}</div>`;

    return `<div class="page" style="background:#dff3ef"><div class="head"><svg viewBox="0 0 740 236">
<clipPath id="sea"><path d="${SEA}"/></clipPath><path d="${SEA}" fill="#0d7387"/>
<circle cx="570" cy="100" r="150" fill="#1b9aaa" clip-path="url(#sea)"/>
${bubbles([
    [430, 56, 9],
    [452, 30, 6],
    [716, 40, 9],
])}
${bigFish("translate(420 -178) scale(.4)")}</svg>
<div><span class="tag" style="color:#0d7387">${texts.tag}</span><h2>${texts.title}</h2></div></div>
<div style="position:absolute;left:${left}px;top:262px">${grid.map((row, index) => [...row].map((letter, column) => square(letter, index, column)).join("")).join("")}</div>
<div class="clues">${clues("across")}${clues("down")}</div>
<span class="number" style="left:48px;background:#0d7387">12</span></div>`;
};

const ear = (x, y, size) => `<g transform="translate(${x} ${y}) scale(${size})">
<path d="M0 130C2 80 0 40 0 0" stroke="#1d5b3c" stroke-width="6" fill="none"/>
${[0, 19, 38, 57]
    .map(
        (shift) =>
            `<path d="M0 ${18 + shift}C-20 ${14 + shift}-22-${4 - shift} -18 ${-10 + shift}-4 ${-4 + shift} 0 ${4 + shift} 0 ${18 + shift}ZM0 ${18 + shift}C20 ${14 + shift} 22 ${-4 + shift} 18 ${-10 + shift} 4 ${-4 + shift} 0 ${4 + shift} 0 ${18 + shift}Z" fill="#ffd9a8"/>`,
    )
    .join("")}
<path d="M0 6C-9-6-7-18 0-26 7-18 9-6 0 6Z" fill="#ffd9a8"/></g>`;

const wordSearch = (locale) => {
    const { grid, places } = PUZZLES[locale].wordSearch;
    const { tag, title } = TEXTS[locale].wordSearch;
    return `<div class="page" style="background:#e6f4dc"><div class="head"><svg viewBox="0 0 740 236">
<path d="M0 0H740V200C600 236 480 190 340 212S100 236 0 206Z" fill="#2f8f5b"/><circle cx="590" cy="96" r="78" fill="#ff9c7e"/>
<path d="M400 190C500 110 640 120 740 150V204C600 236 480 190 380 208Z" fill="#1d6e45"/>
${ear(470, 70, 0.9)}${ear(530, 50, 1.05)}${ear(596, 62, 1)}${ear(660, 46, 1.1)}</svg>
<div><span class="tag" style="color:#1d6e45">${tag}</span><h2>${title}</h2></div></div>
<div class="letters">${[...grid.join("")].map((letter) => `<span>${letter}</span>`).join("")}</div>
<div class="words">${places.map(({ word }) => `<span>${word}</span>`).join("")}</div>
<span class="number" style="right:48px;background:#1d6e45">13</span></div>`;
};

const PAGES = { cover, crossword, "word-search": wordSearch };

export const pageNames = Object.keys(PAGES);

// Lilita One and Nunito: SIL Open Font License 1.1, from Google Fonts
export const pageHtml = (locale, name) => `<!DOCTYPE html><html lang="${locale}"><head><meta charset="utf-8"><title>${name}</title>
<link href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@600;700;800;900&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body>${PAGES[name](locale)}</body></html>`;
