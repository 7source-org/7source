import { BookOpenIcon, LightbulbIcon, PrinterIcon } from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Magazine } from "@/components/magazine/magazine";
import { foundWords, LETTERS, PAGE } from "@/components/magazine/puzzles";

const STEPS = [
    ["theme", LightbulbIcon],
    ["magazine", BookOpenIcon],
    ["print", PrinterIcon],
] as const;

const PAGES = [
    ["cover", "cover"],
    ["crossword", "crossword"],
    ["wordSearch", "word-search"],
] as const;

const LOGO = { width: 1008, height: 163 };

export function PuzzleShaper() {
    const t = useTranslations("PuzzleShaper");
    const locale = useLocale();
    const pages = PAGES.map(([key, file]) => ({
        src: `/magazine/${locale}/${file}.webp`,
        alt: t(`magazine.${key}.alt`),
        button: t(`magazine.${key}.button`),
    }));
    // A circle leaves a margin of 3 inside the squares of its word
    const found = foundWords(locale).map(({ word, row, column }) => ({
        x: LETTERS.left + column * LETTERS.size + 3,
        y: LETTERS.top + row * LETTERS.size + 3,
        width: word.length * LETTERS.size - 6,
        height: LETTERS.size - 6,
    }));

    return (
        <section className="section-space">
            <div className="wrap grid items-center gap-[clamp(2.5rem,6vw,5.5rem)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
                <div>
                    <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        <span role="img" aria-label={t("logo")} className="h-6.25 sm:h-7.5">
                            <Image src="/brand/puzzleshaper-horizontal-color.svg" alt="" {...LOGO} className="h-full w-auto dark:hidden" />
                            <Image
                                src="/brand/puzzleshaper-horizontal-dark.svg"
                                alt=""
                                {...LOGO}
                                className="hidden h-full w-auto dark:block"
                            />
                        </span>
                        <span className="rounded-full bg-warning-soft px-3 py-1.25 text-sm leading-[1.3] font-bold text-warning">
                            {t("status")}
                        </span>
                    </p>
                    <h2 className="mt-4 mb-4.5">{t("heading")}</h2>
                    <p className="mb-4 text-[clamp(1.1875rem,1.7vw,1.4375rem)] leading-normal font-semibold tracking-[-0.01em]">
                        {t("need")}
                    </p>
                    <p>{t("intro")}</p>
                    <ol className="mt-7.5 mb-6.5 grid gap-5">
                        {STEPS.map(([key, Icon]) => (
                            <li key={key} className="flex gap-4">
                                <span className="grid size-13 shrink-0 place-items-center rounded-[0.875rem] bg-primary text-on-primary">
                                    <Icon aria-hidden className="size-5.5" />
                                </span>
                                <div>
                                    <h3 className="text-[1.1875rem] leading-[1.6] tracking-normal">{t(`steps.${key}.title`)}</h3>
                                    <p className="leading-normal text-ink-muted">{t(`steps.${key}.body`)}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                    <p className="text-sm leading-normal text-ink-muted">{t("digital")}</p>
                </div>
                <figure>
                    <Magazine size={PAGE} pages={pages} found={found} label={t("magazine.pages")} />
                    <figcaption className="mt-3 text-center text-sm leading-normal text-ink-muted">{t("magazine.caption")}</figcaption>
                </figure>
            </div>
        </section>
    );
}
