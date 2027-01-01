import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/** Next.js navigation that keeps the visitor's language in the address: use these instead of `next/link` and `next/navigation`. */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
