import { useTranslations } from "next-intl";

export function Plans() {
    const t = useTranslations("Plans");
    return (
        <section className="on-deep section-space bg-surface-deep">
            <div className="wrap">
                <h2>{t("heading")}</h2>
            </div>
        </section>
    );
}
