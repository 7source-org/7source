import { notFound } from "next/navigation";

// Unknown addresses: without this route Next.js would answer its own page, not ../not-found.tsx
export default function UnknownPage() {
    notFound();
}
