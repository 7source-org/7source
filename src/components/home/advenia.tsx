import { useTranslations } from "next-intl";

export function Advenia() {
    const t = useTranslations("Advenia");
    return (
        <section id="advenia" className="section-space bg-surface-subtle">
            <div className="wrap">
                <h2>{t("heading")}</h2>
            </div>
        </section>
    );
}
