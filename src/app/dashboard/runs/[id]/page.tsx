import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation"; // Correct import
import { ObservabilityService } from "@/lib/observability";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Clock, Code, Terminal } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function RunDetailsPage({ params }: PageProps) {
    const session = await auth.api.getSession({
        headers: await headers()
    });

    if (!session) redirect("/login");

    const { id } = await params;
    const run = await ObservabilityService.getRunDetails(id);

    if (!run) notFound();

    // Basic security check: Ensure user owns this run via workspace
    // In real app, we'd check workspace membership. 
    // For MVP assuming if it exists and we found it, we show it (unsafe!)
    // TODO: Add WorkspaceService.hasPermission check here.

    return (
        <div className="container mx-auto px-4 py-8 space-y-6 max-w-5xl">

            {/* Back Nav */}
            <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="gap-2 pl-0 hover:bg-transparent hover:text-primary">
                    <ArrowLeft className="h-4 w-4" /> Back to Dashboard
                </Button>
            </Link>

            {/* Header */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        Run #{run.id.split('-')[0]}
                    </h1>
                    <p className="text-muted-foreground flex items-center gap-2">
                        Workflow: <span className="text-foreground font-medium">{run.workflow.name}</span>
                    </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                    <Badge variant={run.status === 'COMPLETED' ? 'default' : 'destructive'} className="text-lg px-4 py-1 uppercase">
                        {run.status}
                    </Badge>
                    <span className="text-sm font-mono text-muted-foreground">
                        {run.durationMs ? `${run.durationMs}ms` : 'Duration unknown'}
                    </span>
                </div>
            </div>

            <Separator />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Input / Output */}
                <Card className="h-full">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Code className="h-4 w-4" /> Input / Output
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">Input Snapshot</h4>
                            <pre className="bg-muted/50 p-4 rounded-lg overflow-x-auto text-xs font-mono">
                                {JSON.stringify(run.inputSnapshot, null, 2)}
                            </pre>
                        </div>
                        {run.outputSnapshot && (
                            <div>
                                <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">Output Snapshot</h4>
                                <pre className="bg-muted/50 p-4 rounded-lg overflow-x-auto text-xs font-mono">
                                    {JSON.stringify(run.outputSnapshot, null, 2)}
                                </pre>
                            </div>
                        )}
                        {run.error && (
                            <div>
                                <h4 className="text-xs font-semibold uppercase text-red-500 mb-2">Error Details</h4>
                                <pre className="bg-red-950/20 text-red-500 p-4 rounded-lg overflow-x-auto text-xs font-mono border border-red-900/50">
                                    {JSON.stringify(run.error, null, 2)}
                                </pre>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Execution Logs */}
                <Card className="h-full bg-zinc-950 border-zinc-900">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base text-zinc-100">
                            <Terminal className="h-4 w-4" /> Live Logs
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2 font-mono text-xs">
                            {run.logs.length === 0 ? (
                                <span className="text-zinc-600 italic">No logs found.</span>
                            ) : (
                                run.logs.map((log) => (
                                    <div key={log.id} className="flex gap-4 border-b border-zinc-900/50 pb-2 mb-2 last:border-0">
                                        <span className="text-zinc-500 shrink-0">
                                            {new Date(log.timestamp).toISOString().split('T')[1].slice(0, 8)}
                                        </span>
                                        <span className={log.level === 'ERROR' ? 'text-red-400' : 'text-zinc-300'}>
                                            [{log.level}] {log.message}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
