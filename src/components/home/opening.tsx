import { useTranslations } from "next-intl";
import { actionLink } from "@/components/action-link";
import { buttonVariants } from "@/components/ui/button";

export function Opening() {
    const t = useTranslations("Home");
    return (
        <section className="wrap pt-5 pb-10 lg:pt-8 lg:pb-18">
            <h1 className="max-w-2xl">{t("heading")}</h1>
            <p className="lead my-7">{t("intro")}</p>
            <div className="flex flex-wrap gap-3">
                <a href="#advenia" className={buttonVariants({ className: actionLink + " hover:bg-primary-hover" })}>
                    {t("meetAdvenia")}
                </a>
                <a href="#free" className={buttonVariants({ variant: "outline", className: actionLink })}>
                    {t("whyFree")}
                </a>
            </div>
        </section>
    );
}
