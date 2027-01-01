import { contactEmail } from "@/lib/site-facts";
import { cn } from "@/lib/utils";

export function ContactEmail({ className }: { className?: string }) {
    return (
        <a href={`mailto:${contactEmail}`} className={cn("underline underline-offset-3 hover:decoration-2", className)}>
            {contactEmail}
        </a>
    );
}
