import { useTranslations } from "next-intl";

export function Free() {
    const t = useTranslations("Free");
    return (
        <section id="free" className="section-space bg-surface-tint">
            <div className="wrap">
                <h2 className="text-center">{t("heading")}</h2>
            </div>
        </section>
    );
}
