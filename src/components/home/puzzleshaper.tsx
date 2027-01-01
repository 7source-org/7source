import { useTranslations } from "next-intl";

export function PuzzleShaper() {
    const t = useTranslations("PuzzleShaper");
    return (
        <section className="section-space">
            <div className="wrap">
                <h2>{t("heading")}</h2>
            </div>
        </section>
    );
}
