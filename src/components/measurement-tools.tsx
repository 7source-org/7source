import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

export default function MeasurementTools({ beforeSend }: { beforeSend: <T>(event: T) => T | null }) {
    return (
        <>
            <Analytics beforeSend={beforeSend} />
            <SpeedInsights beforeSend={beforeSend} />
        </>
    );
}
