import { auth } from "@/lib/auth";
import { headers, cookies } from "next/headers";
import { redirect } from "next/navigation";
import { WorkspaceService } from "@/lib/workspaces";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Play, MoreVertical } from "lucide-react";
import Link from "next/link";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default async function WorkflowsPage() {
    const session = await auth.api.getSession({
        headers: await headers()
    });

    if (!session) redirect("/login");

    const workspaces = await WorkspaceService.getUserWorkspaces(session.user.id);
    if (!workspaces.length) return <div>No workspace</div>;
    const cookieStore = await cookies();
    const activeWorkspaceId = cookieStore.get("active-workspace")?.value;
    const activeWorkspace = workspaces.find(w => w.id === activeWorkspaceId) || workspaces[0];

    const workflows = await prisma.workflow.findMany({
        where: { workspaceId: activeWorkspace.id },
        include: {
            automationVersion: {
                include: { automation: true }
            },
            runs: {
                orderBy: { startedAt: 'desc' },
                take: 1
            }
        },
        orderBy: { createdAt: 'desc' }
    });

    return (
        <div className="container mx-auto max-w-7xl px-6 py-10 space-y-8 animate-in fade-in duration-500">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Workflows</h1>
                    <p className="text-muted-foreground mt-1 text-lg">
                        Manage your automation fleet for <span className="font-semibold text-foreground">{activeWorkspace.name}</span>
                    </p>
                </div>
                <Link href="/dashboard/workflows/new">
                    <Button size="lg" className="shadow-lg hover:shadow-xl transition-all duration-200">
                        <Plus className="mr-2 h-5 w-5" />
                        New Workflow
                    </Button>
                </Link>
            </div>

            {/* Quick Stats Row (Placeholder for future real stats) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-gradient-to-br from-card to-muted/20 border-border/50 shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Total Workflows</CardTitle>
                        <div className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{workflows.length}</div>
                    </CardContent>
                </Card>
            </div>

            <Card className="border-border/60 shadow-md">
                <CardHeader>
                    <CardTitle>All Workflows</CardTitle>
                    <CardDescription>
                        List of all configured automations and their recent status.
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    {workflows.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 text-center space-y-4 bg-muted/5">
                            <div className="bg-background p-4 rounded-full shadow-sm ring-1 ring-border">
                                <Plus className="h-8 w-8 text-muted-foreground" />
                            </div>
                            <div className="max-w-md space-y-1">
                                <h3 className="font-semibold text-lg">No workflows created</h3>
                                <p className="text-muted-foreground">
                                    Get started by creating your first automation workflow from our templates.
                                </p>
                            </div>
                            <Link href="/dashboard/workflows/new">
                                <Button variant="outline" className="mt-4">Create Workflow</Button>
                            </Link>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader className="bg-muted/50">
                                <TableRow>
                                    <TableHead className="pl-6 w-[300px]">Name</TableHead>
                                    <TableHead>Automation Template</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Last Execution</TableHead>
                                    <TableHead className="text-right pr-6">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {workflows.map((workflow) => (
                                    <TableRow key={workflow.id} className="group hover:bg-muted/30 transition-colors">
                                        <TableCell className="font-medium pl-6">
                                            <div className="flex flex-col">
                                                <Link href={`/dashboard/workflows/${workflow.id}`} className="text-foreground hover:text-primary transition-colors font-semibold text-base">
                                                    {workflow.name}
                                                </Link>
                                                <span className="text-xs text-muted-foreground font-mono mt-0.5">{workflow.id.slice(0, 8)}...</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Badge variant="outline" className="bg-background">
                                                    {workflow.automationVersion.automation.name}
                                                </Badge>
                                                <span className="text-xs text-muted-foreground">v{workflow.automationVersion.version}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={workflow.isEnabled ? "default" : "secondary"}
                                                className={workflow.isEnabled ? "bg-green-600/10 text-green-700 hover:bg-green-600/20 border-green-600/20 shadow-none dark:text-green-400 dark:border-green-400/30" : ""}
                                            >
                                                {workflow.isEnabled ? "Active" : "Disabled"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {workflow.runs[0] ? (
                                                <div className="flex flex-col text-sm">
                                                    <div className="flex items-center gap-2">
                                                        <span className={`h-2 w-2 rounded-full ${workflow.runs[0].status === 'COMPLETED' ? 'bg-green-500' : 'bg-amber-500'}`} />
                                                        <span className="font-medium text-foreground">{workflow.runs[0].status}</span>
                                                    </div>
                                                    <span className="text-xs text-muted-foreground mt-0.5">
                                                        {new Date(workflow.runs[0].startedAt).toLocaleDateString()} at {new Date(workflow.runs[0].startedAt).toLocaleTimeString()}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-muted-foreground text-sm italic">Never run</span>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right pr-6">
                                            <Link href={`/dashboard/workflows/${workflow.id}`}>
                                                <Button size="icon" variant="ghost" className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <MoreVertical className="h-4 w-4" />
                                                </Button>
                                            </Link>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
