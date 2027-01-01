import { useTranslations } from "next-intl";
import { actionLink } from "@/components/action-link";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
    const t = useTranslations("NotFound");
    return (
        <section className="wrap flex flex-1 flex-col items-center justify-center py-16 text-center lg:py-28">
            <h1>{t("heading")}</h1>
            <p className="lead mt-5 mb-8">{t("description")}</p>
            <div className="flex flex-wrap justify-center gap-3">
                <Link href="/" className={buttonVariants({ className: actionLink + " hover:bg-primary-hover" })}>
                    {t("home")}
                </Link>
                <Link href={{ pathname: "/", hash: "advenia" }} className={buttonVariants({ variant: "outline", className: actionLink })}>
                    {t("tools")}
                </Link>
            </div>
        </section>
    );
}
