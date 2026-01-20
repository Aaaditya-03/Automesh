import { auth } from "@/lib/auth";
import { headers, cookies } from "next/headers";
import { redirect } from "next/navigation";
import { WorkspaceService } from "@/lib/workspaces";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createWorkflowAction } from "@/actions/workflows";

export default async function NewWorkflowPage() {
    const session = await auth.api.getSession({
        headers: await headers()
    });

    if (!session) redirect("/login");

    const workspaces = await WorkspaceService.getUserWorkspaces(session.user.id);
    if (!workspaces.length) return <div>No workspace</div>;
    const cookieStore = await cookies();
    const activeWorkspaceId = cookieStore.get("active-workspace")?.value;
    const activeWorkspace = workspaces.find(w => w.id === activeWorkspaceId) || workspaces[0];

    // Fetch available Automations (Templates)
    const automations = await prisma.automation.findMany({
        where: { status: 'PUBLISHED' },
        include: { versions: { orderBy: { publishedAt: 'desc' }, take: 1 } }
    });

    return (
        <div className="container max-w-3xl mx-auto px-4 py-12">
            <div className="mb-8 text-center space-y-2">
                <h1 className="text-3xl font-bold tracking-tight">Create New Workflow</h1>
                <p className="text-muted-foreground text-lg">Set up a new automation instance for your workspace.</p>
            </div>

            <Card className="border-border/60 shadow-lg">
                <CardHeader className="bg-muted/20 border-b pb-6">
                    <CardTitle>Workflow Configuration</CardTitle>
                    <CardDescription>Define the core settings for your automation.</CardDescription>
                </CardHeader>
                <CardContent className="pt-8 px-8">
                    <form action={createWorkflowAction} className="space-y-8">
                        <input type="hidden" name="workspaceId" value={activeWorkspace.id} />

                        <div className="space-y-3">
                            <Label htmlFor="name" className="text-base">Workflow Name</Label>
                            <Input
                                id="name"
                                name="name"
                                placeholder="e.g. Daily Lead Sync"
                                required
                                className="h-11 text-md"
                            />
                            <p className="text-sm text-muted-foreground">A descriptive name for this specific instance.</p>
                        </div>

                        <div className="space-y-3">
                            <Label htmlFor="automationId" className="text-base">Automation Template</Label>
                            <Select name="automationId" required>
                                <SelectTrigger className="h-11">
                                    <SelectValue placeholder="Select a template..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {automations.map(auto => (
                                        <SelectItem key={auto.id} value={auto.versions[0]?.id || ''}>
                                            <div className="flex flex-col items-start py-1">
                                                <span className="font-semibold">{auto.name}</span>
                                                <span className="text-xs text-muted-foreground">Latest v{auto.versions[0]?.version}</span>
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <p className="text-sm text-muted-foreground">
                                Choose the logic blueprint you want to run.
                            </p>
                        </div>

                        <div className="space-y-3">
                            <Label htmlFor="environment" className="text-base">Environment</Label>
                            <div className="grid grid-cols-2 gap-4">
                                <label className="cursor-pointer">
                                    <input type="radio" name="environment" value="DEV" className="peer sr-only" />
                                    <div className="rounded-lg border-2 border-muted hover:border-primary/50 peer-checked:border-primary peer-checked:bg-primary/5 p-4 transition-all">
                                        <div className="font-semibold mb-1">Development</div>
                                        <div className="text-xs text-muted-foreground">For testing and debugging.</div>
                                    </div>
                                </label>
                                <label className="cursor-pointer">
                                    <input type="radio" name="environment" value="PROD" defaultChecked className="peer sr-only" />
                                    <div className="rounded-lg border-2 border-muted hover:border-primary/50 peer-checked:border-primary peer-checked:bg-primary/5 p-4 transition-all">
                                        <div className="font-semibold mb-1">Production</div>
                                        <div className="text-xs text-muted-foreground">Live data, real side-effects.</div>
                                    </div>
                                </label>
                            </div>
                        </div>

                        <div className="flex justify-between items-center pt-6 border-t mt-6">
                            <Button variant="ghost" type="button">Cancel</Button>
                            <Button type="submit" size="lg" className="min-w-[150px]">Create Workflow</Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
