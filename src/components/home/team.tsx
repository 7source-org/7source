import { useTranslations } from "next-intl";

export function Team() {
    const t = useTranslations("Team");
    return (
        <section className="section-space">
            <div className="wrap">
                <h2 className="text-center">{t("heading")}</h2>
            </div>
        </section>
    );
}
