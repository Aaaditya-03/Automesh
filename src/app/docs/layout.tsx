import Link from "next/link";
import { Book, Code, Coins, Layers, Layout, Shield } from "lucide-react";

export default function DocsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex flex-col min-h-screen">
            {/* Docs Header */}
            <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container flex h-14 items-center">
                    <div className="mr-4 hidden md:flex">
                        <Link href="/" className="mr-6 flex items-center space-x-2">
                            <span className="hidden font-bold sm:inline-block">Automesh Docs</span>
                        </Link>
                    </div>
                </div>
            </header>

            <div className="container flex-1 items-start md:grid md:grid-cols-[220px_minmax(0,1fr)] md:gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10">
                {/* Sidebar */}
                <aside className="fixed top-14 z-30 -ml-2 hidden h-[calc(100vh-3.5rem)] w-full shrink-0 md:sticky md:block">
                    <div className="h-full py-6 pr-6 lg:py-8">
                        <nav className="grid grid-flow-row auto-rows-max text-sm gap-2">
                            <SidebarLink href="/docs" icon={<Book className="h-4 w-4" />} label="Overview" />
                            <SidebarLink href="/docs/contracts" icon={<Code className="h-4 w-4" />} label="Contracts" />
                            <SidebarLink href="/docs/credits" icon={<Coins className="h-4 w-4" />} label="Credits & Billing" />
                            <SidebarLink href="/docs/composability" icon={<Layers className="h-4 w-4" />} label="Composability" />
                            <SidebarLink href="/docs/reliability" icon={<Shield className="h-4 w-4" />} label="Reliability" />
                            <SidebarLink href="/docs/creators" icon={<Layout className="h-4 w-4" />} label="Creator Guide" />
                        </nav>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="relative py-6 lg:gap-10 lg:py-8 xl:grid xl:grid-cols-[1fr_300px]">
                    <div className="mx-auto w-full min-w-0">
                        <div className="prose prose-zinc dark:prose-invert max-w-none">
                            {children}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}

function SidebarLink({ href, icon, label }: { href: string, icon: React.ReactNode, label: string }) {
    return (
        <Link
            href={href}
            className="group flex w-full items-center rounded-md border border-transparent px-2 py-1.5 hover:bg-muted hover:text-foreground text-muted-foreground transition-colors"
        >
            <div className="mr-2 text-muted-foreground group-hover:text-foreground">{icon}</div>
            <span className="font-medium">{label}</span>
        </Link>
    )
}
