/**
 * The pixel drawings of the site. Each figure is a few filled shapes on a 24 by 24 board, painted in order, and is read
 * into cells at the size it is shown. Tones are the `--px1` to `--px16` colors of theme.css: 1 to 4 seed, 5 to 8 leaves
 * (dark to light), 9 and 10 wood, 11 fruit, 12 and 13 skin, 14 and 15 gift, 16 hair. Tone 0 clears what is under it.
 */

type Point = readonly [x: number, y: number];
type Outline = { points: readonly Point[]; left: number; right: number; top: number; bottom: number };
type Shape = readonly [outlines: readonly Outline[], tone: number];

const BOARD = 24;
const CURVE_STEPS = 24;
/** Rounding allowed when a cell falls on an edge. */
const EDGE = 1e-9;

/** Keeps the limits of an outline, so reading a cell skips the ones far from it. */
function outlined(points: readonly Point[]): Outline {
    const xs = points.map(([x]) => x);
    const ys = points.map(([, y]) => y);
    return { points, left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
}

const box = (x: number, y: number, width: number, height: number): Outline[] => [
    outlined([
        [x, y],
        [x + width, y],
        [x + width, y + height],
        [x, y + height],
    ]),
];

const circle = (x: number, y: number, radius: number): Outline[] => [
    outlined(
        Array.from({ length: 4 * CURVE_STEPS }, (_, step) => {
            const angle = (step * Math.PI) / (2 * CURVE_STEPS);
            return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)] as const;
        }),
    ),
];

/** Reads an SVG path made of absolute M, L, H, V, C and Z, the ones the figures use. */
function path(source: string): Outline[] {
    const outlines: Point[][] = [];
    for (const [, command, list] of source.matchAll(/([A-Z])([^A-Z]*)/g)) {
        const numbers = (list.match(/[\d.]+/g) ?? []).map(Number);
        if (command === "M") outlines.push([]);
        const outline = outlines[outlines.length - 1];
        if (command === "H") outline.push([numbers[0], outline[outline.length - 1][1]]);
        else if (command === "V") outline.push([outline[outline.length - 1][0], numbers[0]]);
        else if (command === "C") {
            for (let i = 0; i < numbers.length; i += 6) {
                const [x0, y0] = outline[outline.length - 1];
                const [x1, y1, x2, y2, x3, y3] = numbers.slice(i);
                for (let step = 1; step <= CURVE_STEPS; step++) {
                    const t = step / CURVE_STEPS;
                    const at = (a: number, b: number, c: number, d: number) =>
                        (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d;
                    outline.push([at(x0, x1, x2, x3), at(y0, y1, y2, y3)]);
                }
            }
        } else if (command === "M" || command === "L") {
            for (let i = 0; i < numbers.length; i += 2) outline.push([numbers[i], numbers[i + 1]]);
        }
    }
    return outlines.map(outlined);
}

const FIGURES = {
    seed: [
        [path("M5 20.5C1.5 15 4 7.5 10 4.2 14 2 18.5 1.8 21.5 2.5 22.5 6 22 11 19.5 15 15.8 21 9 23.5 5 20.5Z"), 3],
        [path("M5 20.5C9 23.5 15.8 21 19.5 15 22 11 22.5 6 21.5 2.5 20 9 14 17 5 20.5Z"), 1],
        [path("M5 20.5C14 17 20 9 21.5 2.5 17 8 10 13 5 20.5Z"), 2],
        [path("M5.5 14C6 9.5 9 6.5 13 5 11 8 8 10.5 5.5 14Z"), 4],
    ],
    sprout: [
        [path("M11 24V12.5H13V24Z"), 6],
        [path("M12 14C5 14.5 1.5 10.5 1 5 7.5 4.5 12 8 12 14Z"), 7],
        [path("M12 14C12 8 7.5 4.5 1 5 6 7.5 9 10 12 14Z"), 8],
        [path("M12 12C12 6 16 2 23 2 23 8.5 18.5 12.5 12 12Z"), 6],
        [path("M12 12C18.5 12.5 23 8.5 23 2 19 6.5 16 9 12 12Z"), 5],
    ],
    tree: [
        [path("M10.8 24C11.3 20 11 16 10.6 12H13.4C13 16 12.8 20 13.8 24Z"), 10],
        [path("M8.6 24C10.2 23 10.8 22 11 20L11.8 24ZM15.6 24C14.2 23 13.3 22 13 20L12.4 24Z"), 10],
        [path("M12.4 24C12.3 20 12.3 16 12.2 12H13.4C13 16 12.8 20 13.8 24Z"), 9],
        [path("M11.5 19 6.5 14.5 7.6 13.6 12 17.2 16.6 13.2 17.6 14.2 12.6 19Z"), 10],
        [circle(6, 11.2, 4.4), 6],
        [circle(18, 11.2, 4.4), 6],
        [circle(12, 11.6, 4.2), 6],
        [circle(8, 6.4, 4.8), 6],
        [circle(16, 6.4, 4.8), 6],
        [circle(12, 4.6, 4.4), 6],
        [circle(18.6, 12, 3.4), 5],
        [circle(13, 13, 2.6), 5],
        [circle(7.2, 12.8, 2.2), 5],
        [circle(5.4, 10, 3.2), 7],
        [circle(8, 5.6, 3.8), 7],
        [circle(14.6, 5.2, 3.6), 7],
        [circle(12.4, 9.4, 2.8), 7],
        [circle(18, 9.2, 2.6), 7],
        [circle(6.8, 4.6, 1.9), 8],
        [circle(4.4, 8.9, 1.5), 8],
        [circle(13.2, 3, 1.7), 8],
        [circle(12, 8.4, 1.2), 8],
        [box(10.4, 4, 1.6, 1.6), 11],
        [box(16, 6.4, 1.6, 1.6), 11],
        [box(8, 9.6, 1.6, 1.6), 11],
        [box(4.8, 12, 1.6, 1.6), 11],
        [box(18.4, 12, 1.6, 1.6), 11],
        [box(12.8, 12, 1.6, 1.6), 11],
    ],
    give: [
        [path("M2.3 15H4.5V23H2.3ZM5 15H7.2V23H5Z"), 1],
        [path("M2.3 22.7H5V24H2.3ZM5 22.7H8V24H5Z"), 2],
        [path("M1.7 9.5C1.7 8 2.7 7.4 4 7.4H5.6C7 7.4 7.6 8.2 7.6 9.5V16H1.7Z"), 3],
        [path("M4 6H6V8H4Z"), 13],
        [circle(5, 4.3, 2.5), 13],
        [path("M2.4 4.8C1.8 2.2 3.4 0.8 5.4 0.9 7 0.9 7.8 2 7.6 3H4.5L3.7 4.8Z"), 16],
        [path("M4.2 8.8H6.2L8 11.8H9.2V13.5H7C5.6 12.5 4.6 11 4.2 8.8Z"), 2],
        [path("M17 3.5C17 1.3 18.4 0.6 19.6 0.7 21.8 0.8 22.6 2.5 22.5 5L22.8 10.5H19.5Z"), 16],
        [path("M17.8 18H19.2V23H17.8ZM20.2 18H21.6V23H20.2Z"), 12],
        [path("M16.8 22.7H19.2V24H16.8ZM19.6 22.7H21.6V24H19.6Z"), 5],
        [path("M16.6 9.5C16.6 8 17.4 7.4 18.6 7.4H20C21.4 7.4 22.2 8 22.2 9.5L21.8 13 23.4 19H15.8L17 13Z"), 7],
        [path("M18 6H20V8H18Z"), 12],
        [circle(19, 4.3, 2.4), 12],
        [path("M16.7 3.3C17 1.2 18.4 0.6 19.6 0.7 21.8 0.8 22.6 2.5 22.5 5L22.7 9.5H20.8L20 3.3Z"), 16],
        [path("M20 8.8H18L16 11.8H14.8V13.5H17C18.6 12.5 19.6 11 20 8.8Z"), 6],
        [path("M9.5 9H14.5V14H9.5Z"), 14],
        [path("M9 7.5H15V9H9Z"), 14],
        [path("M11.5 7.5H12.5V14H11.5Z"), 15],
        [path("M9.5 5.5H11.5V6H12.5V5.5H14.5V7H12.5V7.5H11.5V7H9.5Z"), 15],
        [path("M8.5 11.8H10.3V13.5H8.5Z"), 13],
        [path("M13.7 11.8H15.5V13.5H13.7Z"), 12],
    ],
    church: [
        [box(2.5, 14, 19, 10), 3],
        [box(17, 14, 4.5, 10), 2],
        [path("M1 15 5.5 9.5H18.5L23 15Z"), 1],
        [box(8.5, 8, 7, 16), 4],
        [box(14, 8, 1.5, 16), 3],
        [path("M7 9 12 2.5 17 9Z"), 1],
        [box(11.5, 0, 1, 4), 2],
        [box(10.5, 1, 3, 1), 2],
        [circle(12, 12, 1.6), 7],
        [path("M10 24V19.5C10 16.8 14 16.8 14 19.5V24Z"), 1],
        [box(4.5, 17.5, 2, 3.5), 8],
        [box(17.5, 17.5, 2, 3.5), 8],
    ],
    calendar: [
        [box(2, 4, 20, 19), 4],
        [box(2, 4, 20, 5), 3],
        [box(2, 21.5, 20, 1.5), 2],
        [box(6, 2, 2, 4.5), 1],
        [box(16, 2, 2, 4.5), 1],
        [box(4, 10.5, 2.5, 2.5), 2],
        [box(8.5, 10.5, 2.5, 2.5), 2],
        [box(13, 10.5, 2.5, 2.5), 7],
        [box(17.5, 10.5, 2.5, 2.5), 2],
        [box(4, 14, 2.5, 2.5), 6],
        [box(8.5, 14, 2.5, 2.5), 2],
        [box(13, 14, 2.5, 2.5), 2],
        [box(17.5, 14, 2.5, 2.5), 7],
        [box(4, 17.5, 2.5, 2.5), 2],
        [box(8.5, 17.5, 2.5, 2.5), 6],
        [box(13, 17.5, 2.5, 2.5), 1],
        [box(17.5, 17.5, 2.5, 2.5), 2],
    ],
    bible: [
        [box(3.5, 1, 17, 22), 1],
        [box(6.5, 1, 14, 18), 3],
        [box(18.5, 1, 2, 18), 2],
        [box(6, 19, 14.5, 2.5), 4],
        [box(12, 4.5, 2, 10), 8],
        [box(9, 7, 8, 2), 8],
        [box(15, 19, 2, 5), 7],
    ],
    heart: [
        [
            path(
                "M12 22.5C4 16.5 1.5 12.5 1.5 8 1.5 4.5 4 2 7 2 9.5 2 11 3.3 12 5.3 13 3.3 14.5 2 17 2 20 2 22.5 4.5 22.5 8 22.5 12.5 20 16.5 12 22.5Z",
            ),
            7,
        ],
        [path("M12 22.5C20 16.5 22.5 12.5 22.5 8 22.5 6 21.8 4.5 20.8 3.5 21 11 17 16 9.5 20.5Z"), 6],
        [box(4.5, 5, 3, 3), 8],
    ],
    door: [
        [box(4, 1, 16, 23), 1],
        [box(6, 3, 12, 21), 8],
        [path("M6 3 13 5.5V24H6Z"), 3],
        [path("M6 3 7.5 3.5V24H6Z"), 2],
        [box(10.5, 14, 1.5, 2), 4],
        [box(1, 22.5, 22, 1.5), 6],
    ],
    review: [
        [box(3, 1, 15, 22), 4],
        [box(3, 21.5, 15, 1.5), 2],
        [box(6, 5, 9, 1.5), 1],
        [box(6, 8.5, 7, 1.5), 2],
        [box(6, 12, 9, 1.5), 2],
        [box(6, 15.5, 4, 1.5), 2],
        [circle(17, 17, 6), 6],
        [circle(16.7, 16.7, 5.2), 7],
        [path("M13.3 17 15 15.3 16.5 16.8 19.5 13.5 21.2 15.2 16.5 20.3Z"), 5],
    ],
    letter: [
        [box(1, 4, 22, 17), 3],
        [path("M1 21 10 11.5H14L23 21Z"), 2],
        [path("M1 4H23L12 14.5Z"), 4],
        [circle(12, 13, 3), 7],
        [circle(12.6, 13.6, 2), 6],
    ],
    cross: [
        [box(1, 1, 21, 21), 1],
        [box(2, 2, 3, 3), 4],
        [box(6, 2, 3, 3), 4],
        [box(10, 2, 3, 3), 4],
        [box(18, 2, 3, 3), 4],
        [box(6, 6, 3, 3), 4],
        [box(18, 6, 3, 3), 4],
        [box(2, 10, 3, 3), 7],
        [box(6, 10, 3, 3), 7],
        [box(10, 10, 3, 3), 7],
        [box(14, 10, 3, 3), 7],
        [box(18, 10, 3, 3), 7],
        [box(6, 14, 3, 3), 4],
        [box(18, 14, 3, 3), 4],
        [box(6, 18, 3, 3), 4],
        [box(10, 18, 3, 3), 4],
        [box(14, 18, 3, 3), 4],
    ],
    book: [
        [path("M1 5.5H23V21.5H1Z"), 1],
        [path("M2.5 3C6 2.3 10 3 12 5V20C10 18 6 17.5 2.5 18.2Z"), 4],
        [path("M21.5 3C18 2.3 14 3 12 5V20C14 18 18 17.5 21.5 18.2Z"), 3],
        [box(4.5, 7, 5.5, 1.4), 2],
        [box(4.5, 10, 5.5, 1.4), 2],
        [box(4.5, 13, 3.5, 1.4), 2],
        [box(16.4, 6.5, 1.8, 8), 8],
        [box(14.4, 8.6, 5.8, 1.8), 8],
    ],
    four: [
        [path("M12.5 1.5H18.5V22.5H13.5V18.5H2.5V14Z"), 3],
        [path("M13.5 7.5V14H8.5Z"), 0],
        [box(13.5, 18.5, 5, 4), 1],
        [box(18.5, 14, 3.5, 4.5), 2],
        [box(2.5, 17, 11, 1.5), 2],
    ],
    zero: [
        [path("M12 1.5C18 1.5 21 5 21 12 21 19 18 22.5 12 22.5 6 22.5 3 19 3 12 3 5 6 1.5 12 1.5Z"), 3],
        [path("M16 2.4C19.5 4 21 7 21 12 21 19 18 22.5 12 22.5 9 22.5 7 21.7 5.6 20.2 12 20.5 16.5 18 16 2.4Z"), 2],
        [path("M5 18.5H19C17.5 21.5 15 22.5 12 22.5 9 22.5 6.5 21.5 5 18.5Z"), 1],
        [path("M12 6.5C14.8 6.5 15.5 8.5 15.5 12 15.5 15.5 14.8 17.5 12 17.5 9.2 17.5 8.5 15.5 8.5 12 8.5 8.5 9.2 6.5 12 6.5Z"), 0],
    ],
} satisfies Record<string, readonly Shape[]>;

export type Figure = keyof typeof FIGURES;

type Placement = { figure: Figure; size: number; left: number; above?: number };

/** Wide boards place several figures on one ground. `above` lifts a figure from it; `ground` is how many rows it has. */
const BOARDS = {
    town: {
        columns: 300,
        rows: 50,
        ground: 2,
        figures: [
            { figure: "tree", size: 36, left: 78 },
            { figure: "sprout", size: 12, left: 115 },
            { figure: "church", size: 48, left: 126 },
            { figure: "sprout", size: 12, left: 173 },
            { figure: "tree", size: 36, left: 186 },
        ],
    },
    lost: {
        columns: 84,
        rows: 33,
        ground: 0,
        figures: [
            { figure: "four", size: 27, left: 0, above: 3 },
            { figure: "zero", size: 27, left: 29, above: 3 },
            { figure: "four", size: 27, left: 57, above: 3 },
        ],
    },
    needs: {
        columns: 52,
        rows: 50,
        ground: 0,
        figures: [
            { figure: "book", size: 24, left: 14, above: 26 },
            { figure: "calendar", size: 24, left: 0 },
            { figure: "cross", size: 24, left: 28 },
        ],
    },
} satisfies Record<string, { columns: number; rows: number; ground: number; figures: Placement[] }>;

export type Board = keyof typeof BOARDS;

export type Cell = { x: number; y: number; tone: number };

/** Whether a point is inside the outlines or on their edge (nonzero rule, as SVG and canvas fill them). */
function contains(outlines: readonly Outline[], x: number, y: number) {
    let winding = 0;
    for (const { points, left, right, top, bottom } of outlines) {
        if (x < left - EDGE || x > right + EDGE || y < top - EDGE || y > bottom + EDGE) continue;
        for (let i = 0; i < points.length; i++) {
            const [ax, ay] = points[i];
            const [bx, by] = points[(i + 1) % points.length];
            const side = (bx - ax) * (y - ay) - (x - ax) * (by - ay);
            if (
                Math.abs(side) < EDGE &&
                x >= Math.min(ax, bx) - EDGE &&
                x <= Math.max(ax, bx) + EDGE &&
                y >= Math.min(ay, by) - EDGE &&
                y <= Math.max(ay, by) + EDGE
            )
                return true;
            if (ay <= y && by > y && side > 0) winding++;
            else if (ay > y && by <= y && side < 0) winding--;
        }
    }
    return winding !== 0;
}

function readFigure(figure: Figure, size: number): Cell[] {
    const shapes: readonly Shape[] = FIGURES[figure];
    const step = BOARD / size;
    const cells: Cell[] = [];
    for (let y = 0; y < size; y++) {
        const row = Array.from({ length: size }, (_, x) => {
            const top = shapes.findLast(([outlines]) => contains(outlines, (x + 0.5) * step, (y + 0.5) * step));
            return top?.[1] ?? 0;
        });
        // A pixel with none beside it is a crumb of a curve, not part of the drawing.
        row.forEach((tone, x) => {
            if (tone && (row[x - 1] || row[x + 1])) cells.push({ x, y, tone });
        });
    }
    return cells;
}

export type Drawing = { columns: number; rows: number; cells: readonly Cell[] };

const isBoard = (name: Figure | Board): name is Board => name in BOARDS;

/** Columns and rows of a drawing, without reading its cells. A wide board has its own size. */
export function drawingSize(name: Figure | Board, size = BOARD) {
    if (!isBoard(name)) return { columns: size, rows: size };
    const { columns, rows } = BOARDS[name];
    return { columns, rows };
}

/** Reads a figure, at `size` cells a side, or a wide board into the cells to paint. Needs no browser. */
export function readDrawing(name: Figure | Board, size = BOARD): Drawing {
    const dimensions = drawingSize(name, size);
    if (!isBoard(name)) return { ...dimensions, cells: readFigure(name, size) };
    const { columns, rows, ground, figures } = BOARDS[name];
    const placed = (figures as Placement[]).flatMap(({ figure, size, left, above = 0 }) =>
        readFigure(figure, size).map(({ x, y, tone }) => ({ x: x + left, y: y + rows - ground - above - size, tone })),
    );
    const soil = Array.from({ length: ground * columns }, (_, i) => {
        const depth = Math.floor(i / columns);
        return { x: i % columns, y: rows - 1 - depth, tone: depth ? 7 : 6 };
    });
    return { ...dimensions, cells: [...placed, ...soil] };
}
