import { ChurchIcon, CodeIcon, ServerIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { PixelDrawing } from "@/components/pixels/pixel-drawing";
import { Link } from "@/i18n/navigation";

const REASONS = [
    ["anyChurch", ChurchIcon],
    ["publicCode", CodeIcon],
    ["independent", ServerIcon],
] as const;

const link = "text-link underline underline-offset-3 hover:decoration-2";

export function Free() {
    const t = useTranslations("Free");
    return (
        <section id="free" className="section-space bg-surface-tint">
            <div className="wrap">
                <div className="text-center">
                    <h2>{t("heading")}</h2>
                    <p className="mt-5 text-[clamp(1.625rem,2.6vw,2.25rem)] leading-tight font-bold tracking-[-0.025em] text-balance">
                        {t("verse")}
                    </p>
                    <p className="mt-2 text-base leading-tight font-semibold text-ink-muted">{t("reference")}</p>
                </div>
                <div className="mt-[clamp(2.5rem,4vw,3.5rem)] grid items-center gap-[clamp(2rem,6vw,5.5rem)] lg:grid-cols-2">
                    <PixelDrawing drawing="give" size={48} label={t("drawing")} className="max-w-60 justify-self-center lg:max-w-100" />
                    <div className="space-y-5.5 text-[clamp(1.125rem,1.6vw,1.3125rem)] leading-[1.65]">
                        <p>{t("gospel")}</p>
                        <p>{t("story")}</p>
                        <p>{t("purpose")}</p>
                    </div>
                </div>
                <ul className="mt-14 mb-5 grid gap-5 lg:grid-cols-3">
                    {REASONS.map(([reason, Icon]) => (
                        <li key={reason} className="rounded-[1.375rem] bg-surface-raised p-6 sm:p-7.5">
                            <span className="grid size-13 place-items-center rounded-[0.875rem] bg-primary text-on-primary">
                                <Icon aria-hidden className="size-5.5" />
                            </span>
                            <h3 className="mt-5 mb-2 text-[1.4375rem]">{t(`${reason}.title`)}</h3>
                            <p className="leading-[1.55] text-ink-muted">
                                {t.rich(`${reason}.body`, {
                                    link: (chunks) => (
                                        <a href="https://github.com/7source-org" className={link}>
                                            {chunks}
                                        </a>
                                    ),
                                })}
                            </p>
                        </li>
                    ))}
                </ul>
                <p className="rounded-[1.375rem] bg-surface-raised px-7.5 py-6.5 leading-[1.55]">
                    <strong className="font-bold">{t("ministry.title")}</strong>{" "}
                    {t.rich("ministry.body", {
                        link: (chunks) => (
                            <Link href="/about" className={link}>
                                {chunks}
                            </Link>
                        ),
                    })}
                </p>
            </div>
        </section>
    );
}
