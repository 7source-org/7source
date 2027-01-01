import type { Page } from "@playwright/test";
import { languages } from "../setup/pages";
import { expect, test } from "../setup/test";

const tree = (page: Page) => page.getByRole("img", { name: "Uma semente feita de pixels brota e vira uma árvore." });
const pause = (page: Page) => page.getByRole("button", { name: "Pausar animações" });
const play = (page: Page) => page.getByRole("button", { name: "Ativar animações" });

/** What the drawing shows now. */
const picture = (page: Page) => tree(page).evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());

/** The distinct pictures shown during two seconds, longer than the change from one figure to the next. */
const pictures = (page: Page) =>
    tree(page).evaluate(async (canvas: HTMLCanvasElement) => {
        const seen = new Set<string>();
        const end = performance.now() + 2000;
        while (performance.now() < end) {
            seen.add(canvas.toDataURL());
            await new Promise((resolve) => setTimeout(resolve, 100));
        }
        return seen.size;
    });

test("the seed grows into a tree until the visitor pauses it, and the choice is not kept", async ({ page, browser }) => {
    const calm = await browser.newPage({ reducedMotion: "reduce", viewport: page.viewportSize() });
    await calm.goto(new URL("/pt", test.info().project.use.baseURL).href);
    await expect(play(calm)).toBeVisible();
    const finished = await picture(calm);
    await calm.close();

    await page.goto("/pt");
    await expect.poll(() => picture(page)).not.toBe(finished);
    await pause(page).click();
    await expect.poll(() => picture(page)).toBe(finished);
    expect(await pictures(page)).toBe(1);

    await play(page).press("Enter");
    await expect.poll(() => picture(page)).not.toBe(finished);
    await pause(page).click();
    await page.reload();
    await expect(pause(page)).toBeVisible();
});

test("reduced motion shows the finished tree, and the button still plays it", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/pt");
    await expect(play(page)).toBeVisible();
    expect(await pictures(page)).toBe(1);
    await play(page).click();
    await expect.poll(() => pictures(page)).toBeGreaterThan(1);
});

test("the drawing stops off screen", async ({ page }) => {
    await page.goto("/pt");
    await expect.poll(() => pictures(page)).toBeGreaterThan(1);
    await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
    await expect(tree(page)).not.toBeInViewport();
    // A change already under way ends first. The next one would come within five seconds.
    await expect.poll(() => pictures(page)).toBe(1);
    expect([await pictures(page), await pictures(page)]).toEqual([1, 1]);
});

test("the drawing follows the theme and the width of the screen", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.goto("/pt");
    await expect(play(page)).toBeVisible();
    const light = await picture(page);
    await page.emulateMedia({ colorScheme: "dark" });
    await expect.poll(() => picture(page)).not.toBe(light);
    await page.emulateMedia({ colorScheme: "light" });
    await expect.poll(() => picture(page)).toBe(light);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => tree(page).evaluate((canvas: HTMLCanvasElement) => canvas.width - canvas.clientWidth)).toBe(0);
});

test("the opening moves nothing while it loads", async ({ page }) => {
    await page.goto("/pt");
    await expect.poll(() => pictures(page)).toBeGreaterThan(1);
    const shift = await page.evaluate(
        () =>
            new Promise<number>((resolve) => {
                new PerformanceObserver((list) =>
                    resolve(list.getEntries().reduce((sum, entry) => sum + (entry as PerformanceEntry & { value: number }).value, 0)),
                ).observe({ type: "layout-shift", buffered: true });
                setTimeout(() => resolve(0), 500);
            }),
    );
    expect(shift).toBe(0);
});

test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("the opening keeps its texts, its links and the space of the drawing", async ({ page }) => {
        await page.goto("/pt");
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expect(page.getByRole("main").getByRole("link", { name: "Conheça o Advenia" })).toBeVisible();
        await expect(pause(page)).toBeHidden();
        const space = await tree(page).boundingBox();
        expect(space?.height).toBeGreaterThan(300);
        expect(space?.height).toBeCloseTo(space?.width ?? 0);
    });

    test("the schedule is complete", async ({ page }) => {
        await page.goto("/pt");
        const board = page.getByRole("figure", { name: "Exemplo de escala no Advenia" });
        await expect(board).toContainText("5 de 5 confirmados");
        await expect(board).toContainText("Tiago Nunes");
        await expect(board).toContainText("Escala pronta. Todos já foram avisados.");
        await expect(board).not.toContainText("Lucas Ferreira");
    });
});

const schedules = [
    ["/pt", "https://advenia.7source.org/pt"],
    ["/en", "https://advenia.7source.org/en"],
    ["/es", "https://advenia.7source.org/es"],
];

for (const [index, [address, site]] of schedules.entries()) {
    const [, locale, { Advenia, Motion }] = languages[index];
    const { schedule, status, steps, team } = Advenia.after;
    const count = (number: number) => status.count.replace("{number}", String(number));

    test(`the schedule in ${locale} recovers from an absence, and nothing around it moves`, async ({ page }) => {
        test.slow();
        await page.clock.install();
        await page.goto(address);
        const board = page.getByRole("figure", { name: schedule });
        const sound = board.getByRole("listitem").filter({ hasText: team.sound.role });
        const heights = async () => {
            const parts = [board, ...(await board.getByRole("listitem").all())];
            return Promise.all(parts.map(async (part) => (await part.boundingBox())?.height));
        };

        for (const width of [1280, 1024, 768, 390, 320]) {
            await page.setViewportSize({ width, height: 900 });
            await page.getByRole("button", { name: Motion.pause }).click();
            await board.scrollIntoViewIfNeeded();
            await expect(board).toContainText(steps.ready);
            const finished = await heights();
            await page.getByRole("button", { name: Motion.play }).press("Enter");
            await board.scrollIntoViewIfNeeded();
            await expect(board).toContainText(steps.published);
            await expect(board).toContainText(count(0));
            expect(await heights(), `published at ${width}px`).toEqual(finished);
            await page.clock.runFor(4700);
            await expect(board).toContainText(steps.replacement);
            await expect(board).toContainText(count(4));
            await expect(sound).toContainText(team.sound.person);
            await expect(sound).toContainText(status.declined);
            expect(await heights(), `replacement at ${width}px`).toEqual(finished);
            await page.clock.runFor(2600);
            await expect(board).toContainText(steps.accepted);
            await expect(board).toContainText(count(5));
            await expect(sound).toContainText(team.sound.substitute);
            expect(await heights(), `accepted at ${width}px`).toEqual(finished);
        }
    });

    test(`Advenia's site opens in ${locale}`, async ({ page }) => {
        await page.goto(address);
        await expect(page.getByRole("link", { name: Advenia.visit })).toHaveAttribute("href", site);
    });
}

test("the opening leads to Advenia below the header", async ({ page }) => {
    for (const width of [1280, 390]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto("/pt");
        await page.getByRole("main").getByRole("link", { name: "Conheça o Advenia" }).click();
        const heading = page.getByRole("heading", { name: "Chega o sábado, e falta alguém no som" });
        await expect(heading).toBeInViewport({ ratio: 1 });
        const header = await page.getByRole("banner").boundingBox();
        expect((await heading.boundingBox())?.y).toBeGreaterThanOrEqual(header!.y + header!.height);
    }
});

test("the opening leads to why it is free, and from there to About and the public code", async ({ page }) => {
    for (const width of [1280, 390]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto("/pt");
        await page.getByRole("link", { name: "Saiba por que é de graça" }).click();
        const heading = page.getByRole("heading", { name: "Por que é de graça?" });
        await expect(heading).toBeInViewport({ ratio: 1 });
        const header = await page.getByRole("banner").boundingBox();
        expect((await heading.boundingBox())?.y).toBeGreaterThanOrEqual(header!.y + header!.height);
    }
    await expect(page.getByRole("link", { name: "Ver no GitHub" })).toHaveAttribute("href", "https://github.com/7source-org");
    await page.getByRole("link", { name: "Saiba mais sobre a 7Source" }).click();
    await expect(page).toHaveURL("/pt/sobre");
});

for (const [index, [address]] of schedules.entries()) {
    const [, locale, { Team }] = languages[index];

    test(`the team in ${locale} fits every screen, with photographs no larger than half of their files`, async ({ page }) => {
        await page.goto(address);
        for (const width of [1440, 768, 639, 320]) {
            await page.setViewportSize({ width, height: 900 });
            for (const { name, role, photo } of [Team.samoa, Team.kim]) {
                const person = page.getByRole("listitem").filter({ hasText: name });
                await person.scrollIntoViewIfNeeded();
                await expect(person.getByText(role)).toBeInViewport();
                const picture = person.getByRole("img", { name: photo });
                await expect.poll(() => picture.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth)).toBeTruthy();
                expect((await picture.boundingBox())?.width, `${name} at ${width}px`).toBeLessThanOrEqual(402);
                expect(await person.evaluate((card) => card.scrollWidth - card.clientWidth), `${name} at ${width}px`).toBe(0);
            }
        }
    });
}

test("reduced motion shows the finished schedule", async ({ page }) => {
    await page.clock.install();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/pt");
    await expect(play(page)).toBeVisible();
    const board = page.getByRole("figure", { name: "Exemplo de escala no Advenia" });
    await board.scrollIntoViewIfNeeded();
    await expect(board).toBeInViewport();
    await page.clock.runFor(5000);
    await expect(board).toContainText("Escala pronta. Todos já foram avisados.");
    await expect(board).toContainText("5 de 5 confirmados");
});
