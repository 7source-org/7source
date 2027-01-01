import { textLink } from "@/components/link-styles";
import { contactEmail } from "@/lib/site-facts";
import { cn } from "@/lib/utils";

export function ContactEmail({ className }: { className?: string }) {
    return (
        <a href={`mailto:${contactEmail}`} className={cn(textLink, className)}>
            {contactEmail}
        </a>
    );
}
