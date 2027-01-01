import Image from "next/image";
import { useTranslations } from "next-intl";

const PEOPLE = ["samoa", "kim"] as const;

export function Team() {
    const t = useTranslations("Team");
    return (
        <section className="section-space">
            <div className="wrap">
                <h2 className="text-center">{t("heading")}</h2>
                {/* A card stops at 436px, so a photograph never passes 402px, half of its file. */}
                <ul className="mx-auto mt-9 grid max-w-[436px] gap-5 sm:mt-13 sm:max-w-[900px] sm:grid-cols-2 sm:gap-7">
                    {PEOPLE.map((person) => (
                        <li key={person} className="rounded-[1.75rem] border bg-surface-raised p-4 text-center shadow-md">
                            <Image
                                src={`/team/${person}.jpg`}
                                alt={t(`${person}.photo`)}
                                width={800}
                                height={800}
                                sizes="(min-width: 940px) 402px, (min-width: 640px) calc(50vw - 68px), min(402px, 100vw - 74px)"
                                className="h-auto w-full rounded-2xl"
                            />
                            <div className="px-3 pt-5.5 pb-3">
                                <h3 className="text-[clamp(1.375rem,2vw,1.6875rem)] tracking-[-0.02em]">{t(`${person}.name`)}</h3>
                                <p className="text-lg/[1.6] text-ink-muted">{t(`${person}.role`)}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
