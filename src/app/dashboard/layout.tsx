import { auth } from "@/lib/auth";
import { headers, cookies } from "next/headers";
import { redirect } from "next/navigation";
import { WorkspaceService } from "@/lib/workspaces";
import { WorkspaceSwitcher } from "@/components/dashboard/workspace-switcher";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, GitBranch, Settings, History, Box } from "lucide-react";
import { DashboardLink } from "@/components/dashboard/dashboard-link";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth.api.getSession({
        headers: await headers()
    });

    if (!session) redirect("/login");

    const workspaces = await WorkspaceService.getUserWorkspaces(session.user.id);
    if (workspaces.length === 0) {
        // Onboarding flow?
        return <div className="p-8">You need a workspace. <Button>Create one</Button></div>
    }

    // Determine Active Workspace
    // 1. Cookie
    // 2. Fallback to first
    const cookieStore = await cookies();
    const activeWorkspaceId = cookieStore.get("active-workspace")?.value || workspaces[0].id;

    // Validate accessibility (in case cookie is stale)
    const validActive = workspaces.find(w => w.id === activeWorkspaceId) || workspaces[0];

    return (
        <div className="flex min-h-[calc(100vh-4rem)]">
            {/* Sidebar */}
            <aside className="hidden w-64 flex-col border-r bg-muted/10 md:flex fixed h-[calc(100vh-4rem)] top-16 left-0 overflow-y-auto">
                <div className="p-4 border-b">
                    <WorkspaceSwitcher workspaces={workspaces} activeWorkspaceId={validActive.id} />
                </div>

                <nav className="flex-1 space-y-1 p-4">
                    <DashboardLink href="/dashboard" icon={LayoutDashboard} label="Overview" exact />
                    <DashboardLink href="/dashboard/workflows" icon={GitBranch} label="Workflows" />
                    <DashboardLink href="/dashboard/runs" icon={History} label="Executions" />
                    <DashboardLink href="/dashboard/settings" icon={Settings} label="Settings" />
                </nav>

                <div className="p-4 border-t">
                    <div className="rounded-lg bg-primary/5 p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Box className="h-4 w-4 text-primary" />
                            <span className="font-semibold text-sm">Credits</span>
                        </div>
                        <div className="text-2xl font-bold font-mono">
                            {/* We could fetch credits here too, but passing down is hard. 
                                Ideally use a Server Component for CreditBalance 
                             */}
                            ---
                        </div>
                        <Button variant="link" size="sm" className="h-auto p-0 text-xs text-muted-foreground">
                            Manage Billing
                        </Button>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            {/* Offset by sidebar width */}
            <main className="flex-1 md:pl-64">
                {children}
            </main>
        </div>
    );
}
