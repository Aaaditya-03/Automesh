import { Button } from "@/components/ui/button";
import { ArrowRight, Terminal, Zap, Shield } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] p-8 text-center space-y-12">

      {/* Hero Section */}
      <div className="space-y-6 max-w-4xl relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/50 border border-border/50 text-sm font-mono text-muted-foreground mb-4">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
          v1.0.0-beta is live
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/60">
          The Marketplace for <br className="hidden md:block" />
          <span className="text-primary">Executable Logic</span>
        </h1>

        <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Buy, compose, and run serverless automations without managing infrastructure.
          Stop reinventing the wheel. Start shipping.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link href="/store">
            <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all hover:scale-105">
              Explore Store <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <Link href="/docs">
            <Button variant="outline" size="lg" className="h-14 px-8 text-lg rounded-full border-primary/20 hover:bg-primary/5">
              <Terminal className="mr-2 h-5 w-5" /> Read the Contracts
            </Button>
          </Link>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full pt-16">
        <FeatureCard
          icon={<Zap className="h-8 w-8 text-yellow-500" />}
          title="Instant Execution"
          description="Powered by a serverless engine. Pay only for the resources your logic consumes. No idle servers."
        />
        <FeatureCard
          icon={<Terminal className="h-8 w-8 text-blue-500" />}
          title="Type-Safe Contracts"
          description="Every automation enforces strict Input/Output schemas. No more guessing what payload to send."
        />
        <FeatureCard
          icon={<Shield className="h-8 w-8 text-green-500" />}
          title="Verified Marketplace"
          description="Audit-trailed, versioned, and community-vetted automations. Trust the code you run."
        />
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="group p-6 rounded-2xl border border-border/40 bg-card/30 backdrop-blur-sm hover:bg-card/50 transition-colors text-left hover:border-primary/20">
      <div className="mb-4 p-3 rounded-xl bg-background/50 w-fit border border-border/50 group-hover:scale-110 transition-transform duration-300">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>
  )
}
