import Link from "next/link";
import { ModeToggle } from "./theme-toggle";
import { Button } from "./ui/button";
import { Sparkles, Box, LayoutGrid } from "lucide-react";

export function Navbar() {
    return (
        <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/40 bg-background/60 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
                {/* Logo Area */}
                <Link href="/" className="flex items-center gap-2 font-mono text-lg font-bold tracking-tighter hover:opacity-80 transition-opacity">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                        <Box className="h-5 w-5" />
                    </div>
                    <span>ATOM<span className="text-primary">MESH</span></span>
                </Link>

                {/* Navigation Links (Desktop) */}
                <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
                    <Link href="/store" className="flex items-center gap-2 hover:text-foreground transition-colors group">
                        <LayoutGrid className="h-4 w-4 group-hover:scale-110 transition-transform" />
                        Store
                    </Link>
                    <Link href="/builder" className="flex items-center gap-2 hover:text-foreground transition-colors group">
                        <Sparkles className="h-4 w-4 group-hover:scale-110 transition-transform" />
                        Builder
                    </Link>
                    <Link href="/dashboard" className="hover:text-foreground transition-colors">
                        Dashboard
                    </Link>
                    <Link href="/docs" className="hover:text-foreground transition-colors">
                        Docs
                    </Link>
                </div>

                {/* Actions Area */}
                <div className="flex items-center gap-4">
                    <Link href="/login">
                        <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
                            Sign In
                        </Button>
                    </Link>
                    <Link href="/get-started">
                        <Button size="sm" className="font-semibold shadow-lg shadow-primary/20">
                            Get Started
                        </Button>
                    </Link>
                    <div className="border-l border-border/50 pl-4">
                        <ModeToggle />
                    </div>
                </div>
            </div>
        </nav>
    );
}
