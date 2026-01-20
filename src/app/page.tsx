import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Calculator, Check, Code2, Database, Layers, Zap } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 overflow-hidden border-b border-border/40">
        <div className="container px-4 md:px-6 mx-auto relative z-10">
          <div className="flex flex-col items-center text-center space-y-6 max-w-4xl mx-auto">
            <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm text-primary font-medium">
              <Zap className="mr-2 h-3.5 w-3.5 fill-primary" />
              <span>Version 1.0 Available Now</span>
            </div>
            <h1 className="text-4xl font-bold tracking-tighter sm:text-6xl md:text-7xl bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-100 to-indigo-300">
              Compute is the New Currency
            </h1>
            <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl leading-relaxed">
              Automesh is the serverless marketplace where automations act as lego blocks.
              Pay only for the steps you execute, backed by a transparent credit ledger.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href="/store">
                <Button size="lg" className="h-12 px-8 text-base">
                  Explore Marketplace <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/docs">
                <Button variant="outline" size="lg" className="h-12 px-8 text-base">
                  Read Documentation
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Abstract Grid Background */}
        <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-primary/20 opacity-20 blur-[100px]"></div>
      </section>

      {/* Visualize Credits Section */}
      <section className="py-24 bg-muted/20 border-b border-border/40">
        <div className="container px-4 md:px-6 mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl font-bold tracking-tight">How Credits Work</h2>
              <p className="text-muted-foreground text-lg">
                Unlike SaaS subscriptions that charge you for "seats", Automesh charges for **value**.
                Every automation contract defines a strict base cost + variable computation cost.
              </p>
              <ul className="space-y-4">
                <li className="flex items-center">
                  <div className="h-8 w-8 rounded-full bg-blue-500/10 flex items-center justify-center mr-4">
                    <Database className="h-4 w-4 text-blue-500" />
                  </div>
                  <span><strong>100 Credits</strong> = 1 Database Sync</span>
                </li>
                <li className="flex items-center">
                  <div className="h-8 w-8 rounded-full bg-purple-500/10 flex items-center justify-center mr-4">
                    <Code2 className="h-4 w-4 text-purple-500" />
                  </div>
                  <span><strong>50 Credits</strong> = 1 AI Prompt</span>
                </li>
                <li className="flex items-center">
                  <div className="h-8 w-8 rounded-full bg-green-500/10 flex items-center justify-center mr-4">
                    <Calculator className="h-4 w-4 text-green-500" />
                  </div>
                  <span><strong>1 Credit</strong> = 10ms Compute Time</span>
                </li>
              </ul>
            </div>
            <div className="relative rounded-xl border bg-background/50 p-8 shadow-2xl">
              <div className="space-y-4 font-mono text-sm">
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Execution ID</span>
                  <span>exec_8f92a1</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Step 1: Fetch Leads</span>
                    <span className="text-red-400">- 20 CR</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Step 2: Enrich (Clearbit)</span>
                    <span className="text-red-400">- 50 CR</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Step 3: Sync CRM</span>
                    <span className="text-red-400">- 15 CR</span>
                  </div>
                </div>
                <div className="flex justify-between border-t pt-2 font-bold text-lg">
                  <span>Total Cost</span>
                  <span className="text-primary">85 CR</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-24 border-b border-border/40">
        <div className="container px-4 md:px-6 mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Composable Automation</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Don't build from scratch. Compose existing verified contracts into powerful workflows.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <UseCaseCard
              icon={<Layers className="h-10 w-10 text-indigo-500" />}
              title="Lead Enrichment"
              description="Automatically hydrate new signups with data from Clearbit and LinkedIn, then route to HubSpot."
            />
            <UseCaseCard
              icon={<Code2 className="h-10 w-10 text-pink-500" />}
              title="Data Pipelines"
              description="ETL made easy. Extract from Postgres, Transform with Python, Load into Snowflake. Zero infra."
            />
            <UseCaseCard
              icon={<Zap className="h-10 w-10 text-yellow-500" />}
              title="AI Agents"
              description="Chain multiple LLM calls to research topics, summarize content, and draft reports automatically."
            />
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 bg-muted/20">
        <div className="container px-4 md:px-6 mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Transparent Pricing</h2>
            <p className="text-muted-foreground">Pay as you go. Top up whenever you need.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <PricingCard
              title="Starter"
              price="500 CR"
              cost="₹500"
              features={["Access to basic contracts", "Community Support", "Manual execution"]}
            />
            <PricingCard
              title="Pro"
              price="1,200 CR"
              cost="₹900"
              popular
              features={["Access to premium contracts", "Priority Support", "Scheduled triggers", "API Access"]}
            />
            <PricingCard
              title="Enterprise"
              price="5,000 CR"
              cost="₹4,000"
              features={["Custom contracts", "Dedicated SLA", "VPC Deployment", "Audit Logs"]}
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border/40 bg-background/50 backdrop-blur">
        <div className="container px-4 md:px-6 mx-auto flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <div className="h-6 w-6 bg-primary/20 rounded-md flex items-center justify-center">
              <span className="font-bold text-primary text-xs">A</span>
            </div>
            <span className="font-bold tracking-tight">Automesh</span>
          </div>
          <div className="flex gap-8 text-sm text-muted-foreground">
            <Link href="/docs" className="hover:text-foreground transition-colors">Documentation</Link>
            <Link href="/store" className="hover:text-foreground transition-colors">Marketplace</Link>
            <Link href="/login" className="hover:text-foreground transition-colors">Login</Link>
          </div>
          <div className="mt-4 md:mt-0 text-xs text-muted-foreground">
            © 2024 Automesh Inc. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

function UseCaseCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="relative group overflow-hidden rounded-xl border bg-background p-6 hover:border-primary/50 transition-colors">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  )
}

function PricingCard({ title, price, cost, features, popular }: { title: string, price: string, cost: string, features: string[], popular?: boolean }) {
  return (
    <div className={`relative flex flex-col p-6 bg-background border rounded-xl shadow-sm ${popular ? 'border-primary shadow-primary/10 scale-105 z-10' : ''}`}>
      {popular && (
        <div className="absolute -top-3 left-0 right-0 mx-auto w-fit px-3 py-1 text-xs font-bold text-primary-foreground bg-primary rounded-full">
          MOST POPULAR
        </div>
      )}
      <div className="mb-4">
        <h3 className="text-lg font-medium text-muted-foreground">{title}</h3>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-3xl font-bold">{cost}</span>
          <span className="text-sm text-muted-foreground">/ {price}</span>
        </div>
      </div>
      <ul className="flex-1 space-y-3 mb-6">
        {features.map((feat) => (
          <li key={feat} className="flex items-center text-sm">
            <Check className="h-4 w-4 text-green-500 mr-2" />
            {feat}
          </li>
        ))}
      </ul>
      <Link href="/store" className="w-full">
        <Button className="w-full" variant={popular ? 'default' : 'outline'}>
          Get Started
        </Button>
      </Link>
    </div>
  )
}
