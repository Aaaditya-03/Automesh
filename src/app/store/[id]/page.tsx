import { notFound } from "next/navigation";
import { SendEmailContract, EnrichLeadContract, DataPipelineContract } from "@/lib/contracts/contracts";
import { SandboxVisualizer } from "@/components/store/sandbox-visualizer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";
import { Check, Shield, Zap, Info } from "lucide-react";

// Mock Data Loader
function getAutomation(id: string) {
    const all = [SendEmailContract, EnrichLeadContract, DataPipelineContract];
    return all.find((a) => a.id === id);
}

// Ensure route params are handled correctly in Next.js 15
interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function StoreItemPage({ params }: PageProps) {
    const { id } = await params;
    const automation = getAutomation(id);

    if (!automation) {
        notFound();
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-6xl">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column: Details */}
                <div className="lg:col-span-2 space-y-8">
                    <div>
                        <div className="flex items-center gap-3 mb-4">
                            <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5">
                                v{automation.version}
                            </Badge>
                            <span className="text-sm text-muted-foreground">ID: {automation.id.split('-')[0]}...</span>
                        </div>
                        <h1 className="text-4xl font-extrabold tracking-tight mb-4">{automation.name}</h1>
                        <p className="text-xl text-muted-foreground">
                            Production-ready automation logic. Validated, versioned, and instant.
                        </p>
                    </div>

                    <Separator />

                    {/* Sandbox Visualization */}
                    <section className="space-y-4">
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                            <Zap className="h-6 w-6 text-yellow-500" />
                            Live Preview
                        </h2>
                        <SandboxVisualizer cost={automation.cost} />
                        <p className="text-xs text-muted-foreground font-mono text-center">
                            * Visual approximation. Actual execution speed depends on network conditions.
                        </p>
                    </section>

                    <Separator />

                    {/* Docs / Description */}
                    <section className="prose prose-neutral dark:prose-invert max-w-none">
                        <h3>Description</h3>
                        <p>
                            This automation allows you to {automation.name.toLowerCase()} securely.
                            It takes structured inputs and returns validated outputs.
                        </p>

                        <h3>Inputs</h3>
                        <pre className="bg-muted p-4 rounded-lg overflow-x-auto">
                            {JSON.stringify(
                                // Extract simplistic shape from Zod schema for display
                                (automation.inputSchema instanceof Object && 'shape' in automation.inputSchema)
                                    // @ts-ignore - We know it's a ZodObject if it has 'shape'
                                    ? Object.keys(automation.inputSchema.shape)
                                    : "Dynamic Schema",
                                null, 2
                            )}
                        </pre>

                        <h3>Side Effects</h3>
                        <ul>
                            {automation.sideEffects.map(effect => (
                                <li key={effect}>{effect.replace('_', ' ')}</li>
                            ))}
                        </ul>
                    </section>
                </div>

                {/* Right Column: Sticky Sidebar */}
                <div className="lg:col-span-1">
                    <div className="sticky top-24">
                        <Card className="p-6 space-y-6 border-primary/20 shadow-2xl shadow-primary/5">
                            <div>
                                <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Price per run</span>
                                <div className="flex items-baseline gap-1 mt-1">
                                    <span className="text-4xl font-extrabold text-primary">{automation.cost.baseCost}</span>
                                    <span className="text-lg font-medium text-muted-foreground">Credits</span>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <Button size="lg" className="w-full font-bold shadow-lg shadow-primary/20">
                                    Add to Workspace
                                </Button>
                                <Button variant="outline" className="w-full">
                                    View Source Contract
                                </Button>
                            </div>

                            <Separator />

                            <div className="space-y-3">
                                <div className="flex items-center gap-3 text-sm">
                                    <Shield className="h-5 w-5 text-green-500" />
                                    <span>Verified by Automesh</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm">
                                    <Check className="h-5 w-5 text-blue-500" />
                                    <span>Type-safe Inputs</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm">
                                    <Info className="h-5 w-5 text-muted-foreground" />
                                    <span>99.9% Uptime SLA</span>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
