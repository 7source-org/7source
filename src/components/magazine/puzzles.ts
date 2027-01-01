import type { Locale } from "@/i18n/config";

type Place = { word: string; direction: "across" | "down" | "diagonal"; row: number; column: number };
type Clue = Place & { number: number; clue: string };

/** Each row of a grid is a string with one letter per square. In a crossword, "." is an empty space. */
type Puzzles = {
    /** `solved` is the word the page shows filled in, as an example. */
    crossword: { grid: string[]; places: Clue[]; solved: string };
    wordSearch: { grid: string[]; places: Place[] };
};

/** Size of a page of the magazine, and where the squares of its word search are. The images have twice this size. */
export const PAGE = { width: 740, height: 1050 };
export const LETTERS = { left: 97, top: 275, size: 42 };

/** The letters of a word as a grid shows them: without accents, except for Ñ, which is a letter of its own. */
export const gridLetters = (word: string) =>
    [...word].map((letter) => (letter === "Ñ" ? letter : letter.normalize("NFD").replace(/\p{M}/gu, ""))).join("");

/** Space between a circle and the edges of the squares of its word. */
const MARGIN = 3;

/** The circles on the page of the word search: around the words written from left to right, from top to bottom. */
export const foundCircles = (locale: Locale) =>
    PUZZLES[locale].wordSearch.places
        .filter(({ direction }) => direction === "across")
        .sort((a, b) => a.row - b.row)
        .map(({ word, row, column }) => ({
            x: LETTERS.left + column * LETTERS.size + MARGIN,
            y: LETTERS.top + row * LETTERS.size + MARGIN,
            width: word.length * LETTERS.size - 2 * MARGIN,
            height: LETTERS.size - 2 * MARGIN,
        }));

/** The puzzles of the magazine. scripts/magazine draws its pages from them: draw them again after a change here. */
export const PUZZLES: Record<Locale, Puzzles> = {
    en: {
        crossword: {
            grid: [
                ".J......J...",
                ".O..N.STORM.",
                ".N.FISH.P...",
                ".A..N.I.P...",
                "THREE.PRAYED",
                "....V.......",
                "....E.......",
                "TARSHISH....",
            ],
            places: [
                { number: 1, word: "JONAH", direction: "down", row: 0, column: 1, clue: "Prophet who tried to run from God" },
                { number: 2, word: "JOPPA", direction: "down", row: 0, column: 8, clue: "Port he sailed from" },
                { number: 3, word: "NINEVEH", direction: "down", row: 1, column: 4, clue: "City where God sent him" },
                { number: 4, word: "STORM", direction: "across", row: 1, column: 6, clue: "It frightened the sailors" },
                { number: 4, word: "SHIP", direction: "down", row: 1, column: 6, clue: "Jonah boarded it to run away" },
                { number: 5, word: "FISH", direction: "across", row: 2, column: 3, clue: "It swallowed the prophet" },
                { number: 6, word: "THREE", direction: "across", row: 4, column: 0, clue: "How many days he spent in the fish" },
                { number: 7, word: "PRAYED", direction: "across", row: 4, column: 6, clue: "What he did inside the fish" },
                { number: 8, word: "TARSHISH", direction: "across", row: 7, column: 0, clue: "City Jonah wanted to reach" },
            ],
            solved: "FISH",
        },
        wordSearch: {
            grid: [
                "CODRIPNFHLECS",
                "ROCKSHRWEAERR",
                "TEHGOOROAIGDU",
                "ARFRUITRRHFSC",
                "OOEFTHSDTLPTR",
                "ROKHORHDBHCEO",
                "OASOWERLGRBRL",
                "RORSPGSCTFIOO",
                "OPEOOAGEDHRKI",
                "EOEOOITWEODCO",
                "DOFTUTLHRDSDS",
                "OINNROOABRDBD",
                "TWTCRRTHORNSF",
            ],
            places: [
                { word: "BIRDS", direction: "down", row: 6, column: 10 },
                { word: "FRUIT", direction: "across", row: 3, column: 2 },
                { word: "HEART", direction: "down", row: 0, column: 8 },
                { word: "PATH", direction: "diagonal", row: 7, column: 4 },
                { word: "ROCKS", direction: "across", row: 1, column: 0 },
                { word: "ROOT", direction: "diagonal", row: 7, column: 2 },
                { word: "SEED", direction: "diagonal", row: 7, column: 6 },
                { word: "SOIL", direction: "diagonal", row: 7, column: 3 },
                { word: "SOWER", direction: "across", row: 6, column: 2 },
                { word: "THORNS", direction: "across", row: 12, column: 6 },
                { word: "WORD", direction: "down", row: 1, column: 7 },
            ],
        },
    },
    "pt-BR": {
        crossword: {
            grid: [
                "........T",
                "N...PEIXE",
                "I.......M",
                "NAVIO...P",
                "I...R...E",
                "V..TARSIS",
                "E.J.C...T",
                ".JONAS..A",
                "..P.O...D",
                "TRES....E",
            ],
            places: [
                { number: 1, word: "TEMPESTADE", direction: "down", row: 0, column: 8, clue: "Assustou os marinheiros" },
                { number: 2, word: "NÍNIVE", direction: "down", row: 1, column: 0, clue: "Cidade para onde Deus o mandou" },
                { number: 3, word: "PEIXE", direction: "across", row: 1, column: 4, clue: "Engoliu o profeta" },
                { number: 4, word: "NAVIO", direction: "across", row: 3, column: 0, clue: "Jonas embarcou nele para fugir" },
                { number: 5, word: "ORAÇÃO", direction: "down", row: 3, column: 4, clue: "O que ele fez dentro do peixe" },
                { number: 6, word: "TÁRSIS", direction: "across", row: 5, column: 3, clue: "Cidade para onde Jonas queria ir" },
                { number: 7, word: "JOPE", direction: "down", row: 6, column: 2, clue: "Porto de onde ele partiu" },
                { number: 8, word: "JONAS", direction: "across", row: 7, column: 1, clue: "Profeta que tentou fugir de Deus" },
                { number: 9, word: "TRÊS", direction: "across", row: 9, column: 0, clue: "Quantos dias ficou no peixe" },
            ],
            solved: "PEIXE",
        },
        wordSearch: {
            grid: [
                "MSONOCGOIAONS",
                "RAECXSAUIMVLO",
                "TSOMOSNMDOMED",
                "CMCSEROAIATES",
                "ACRZMNAOBNNOP",
                "FRUTOATCLVHOA",
                "AESSNONEAATOL",
                "PCRMIAMSOOOPA",
                "TSEMEADORNCDV",
                "EPRAESPINHOSR",
                "RCOAAOEJEILEA",
                "RMIRIEPEDRASI",
                "ANSEPZGRIOARI",
            ],
            places: [
                { word: "AVES", direction: "diagonal", row: 0, column: 9 },
                { word: "CAMINHO", direction: "diagonal", row: 0, column: 5 },
                { word: "CORAÇÃO", direction: "diagonal", row: 1, column: 3 },
                { word: "ESPINHOS", direction: "across", row: 9, column: 4 },
                { word: "FRUTO", direction: "across", row: 5, column: 0 },
                { word: "PALAVRA", direction: "down", row: 4, column: 12 },
                { word: "PEDRAS", direction: "across", row: 11, column: 6 },
                { word: "RAIZ", direction: "diagonal", row: 9, column: 2 },
                { word: "SEMEADOR", direction: "across", row: 8, column: 1 },
                { word: "SEMENTE", direction: "diagonal", row: 0, column: 1 },
                { word: "TERRA", direction: "down", row: 8, column: 0 },
            ],
        },
    },
    "es-419": {
        crossword: {
            grid: [".N...TRES.J", ".I...A....O", ".N..ORACION", ".I.J.S....A", ".V.O.I.N..S", "TEMPESTAD..", "...E...V...", "......PEZ.."],
            places: [
                { number: 1, word: "NÍNIVE", direction: "down", row: 0, column: 1, clue: "Ciudad adonde Dios lo envió" },
                { number: 2, word: "TRES", direction: "across", row: 0, column: 5, clue: "Cuántos días pasó en el pez" },
                { number: 2, word: "TARSIS", direction: "down", row: 0, column: 5, clue: "Ciudad adonde Jonás quería ir" },
                { number: 3, word: "JONÁS", direction: "down", row: 0, column: 10, clue: "Profeta que intentó huir de Dios" },
                { number: 4, word: "ORACIÓN", direction: "across", row: 2, column: 4, clue: "Lo que hizo dentro del pez" },
                { number: 5, word: "JOPE", direction: "down", row: 3, column: 3, clue: "Puerto de donde partió" },
                { number: 6, word: "NAVE", direction: "down", row: 4, column: 7, clue: "Jonás subió a ella para huir" },
                { number: 7, word: "TEMPESTAD", direction: "across", row: 5, column: 0, clue: "Asustó a los marineros" },
                { number: 8, word: "PEZ", direction: "across", row: 7, column: 6, clue: "Se tragó al profeta" },
            ],
            solved: "PEZ",
        },
        wordSearch: {
            grid: [
                "OZAEOBEOOIOFC",
                "PEUIATPRBSLRU",
                "NBISEMBRADORR",
                "AAPVOSTCSIODR",
                "LBPESPINOSZDT",
                "ICMVCEIPPROMI",
                "VCOTLTMANSSPE",
                "SAFRUTOIPSBAR",
                "IMAOASRMLMMLR",
                "AILVIZSPNLBAA",
                "CNSNEMOMCGABB",
                "SOEGLSLNERERT",
                "EEMLPIEDRASAD",
            ],
            places: [
                { word: "AVES", direction: "diagonal", row: 8, column: 2 },
                { word: "CAMINO", direction: "down", row: 6, column: 1 },
                { word: "CORAZÓN", direction: "diagonal", row: 5, column: 1 },
                { word: "ESPINOS", direction: "across", row: 4, column: 3 },
                { word: "FRUTO", direction: "across", row: 7, column: 2 },
                { word: "PALABRA", direction: "down", row: 6, column: 11 },
                { word: "PIEDRAS", direction: "across", row: 12, column: 4 },
                { word: "RAÍZ", direction: "diagonal", row: 1, column: 7 },
                { word: "SEMBRADOR", direction: "across", row: 2, column: 3 },
                { word: "SEMILLA", direction: "diagonal", row: 4, column: 4 },
                { word: "TIERRA", direction: "down", row: 4, column: 12 },
            ],
        },
    },
};
