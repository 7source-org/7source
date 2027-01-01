import { useTranslations } from "next-intl";
import { PixelDrawing } from "@/components/pixels/pixel-drawing";

export function Plans() {
    const t = useTranslations("Plans");
    return (
        <section className="on-deep bg-surface-deep py-[clamp(3rem,6vw,5rem)]">
            <div className="wrap grid items-center gap-5 lg:grid-cols-[13.75rem_minmax(0,1fr)] lg:gap-[clamp(2rem,6vw,5.5rem)]">
                <PixelDrawing drawing="sprout" size={24} className="max-w-30 lg:max-w-none" />
                <div>
                    <h2>{t("heading")}</h2>
                    <p className="mt-4 max-w-[34em] text-[clamp(1.1875rem,1.8vw,1.5rem)] leading-normal text-ink-on-deep/85">{t("body")}</p>
                </div>
            </div>
        </section>
    );
}
