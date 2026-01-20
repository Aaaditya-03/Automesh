import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Settings, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { RunWorkflowForm } from "@/components/dashboard/run-workflow-form";
import { RunHistoryTable } from "@/components/dashboard/run-history-table";

export default async function WorkflowDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const session = await auth.api.getSession({
        headers: await headers()
    });

    if (!session) redirect("/login");

    const workflow = await prisma.workflow.findUnique({
        where: { id },
        include: {
            automationVersion: { include: { automation: true } },
            runs: {
                orderBy: { startedAt: 'desc' },
                take: 20,
                include: {
                    workflow: { select: { name: true } },
                    automationVersion: { select: { version: true } }
                }
            }
        }
    });

    if (!workflow) return <div>Workflow not found</div>;

    return (
        <div className="container mx-auto max-w-7xl px-6 py-10 space-y-8 animate-in slide-in-from-bottom-4 duration-500">

            {/* Navigation & Header */}
            <div>
                <Link href="/dashboard/workflows" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Workflows
                </Link>
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-4xl font-extrabold tracking-tight flex items-center gap-4 text-foreground">
                            {workflow.name}
                            <Badge variant="outline" className="text-base px-3 py-1 bg-background font-normal border-primary/20 text-primary">
                                {workflow.environment}
                            </Badge>
                        </h1>
                        <p className="text-lg text-muted-foreground mt-2 flex items-center gap-2">
                            Using template <span className="font-semibold text-foreground">{workflow.automationVersion.automation.name}</span>
                            <Badge variant="secondary" className="text-xs">v{workflow.automationVersion.version}</Badge>
                        </p>
                    </div>
                    <Button variant="outline" size="sm" className="hidden md:flex">
                        <Settings className="mr-2 h-4 w-4" />
                        Settings
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Column: History */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="border-border/60 shadow-sm h-full flex flex-col">
                        <CardHeader className="border-b bg-muted/20">
                            <CardTitle className="flex items-center gap-2">
                                <Play className="h-5 w-5 text-muted-foreground" />
                                Execution History
                            </CardTitle>
                            <CardDescription>Recent runs of this workflow.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-0 flex-1">
                            <div className="p-4">
                                <RunHistoryTable runs={workflow.runs} />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar Column: Actions & Config */}
                <div className="space-y-6">
                    <Card className="border-primary/20 shadow-lg ring-1 ring-primary/10 bg-gradient-to-b from-card to-background">
                        <CardHeader className="pb-4">
                            <CardTitle>Manual Execution</CardTitle>
                            <CardDescription>Trigger a run immediately for testing.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <RunWorkflowForm workflowId={workflow.id} inputSchema={workflow.automationVersion.inputSchema as any} />
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base">Configuration</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <pre className="bg-muted/50 p-4 rounded-lg text-xs font-mono overflow-auto border border-border/50 max-h-[300px]">
                                {JSON.stringify(workflow.config, null, 2)}
                            </pre>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
