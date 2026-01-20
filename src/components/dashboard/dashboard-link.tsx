"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface DashboardLinkProps {
    href: string;
    icon: any;
    label: string;
    exact?: boolean;
}

export function DashboardLink({ href, icon: Icon, label, exact }: DashboardLinkProps) {
    const pathname = usePathname();

    const isActive = exact
        ? pathname === href
        : pathname.startsWith(href);

    return (
        <Link
            href={href}
            className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 transition-all group",
                isActive
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
        >
            <Icon className={cn("h-4 w-4", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
            {label}
        </Link>
    )
}
