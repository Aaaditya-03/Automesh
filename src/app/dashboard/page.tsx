import { auth } from "@/lib/auth"; // Better Auth
import { headers, cookies } from "next/headers";
import { redirect } from "next/navigation";
import { WorkspaceService } from "@/lib/workspaces";
import { ObservabilityService } from "@/lib/observability";
import { RunHistoryTable } from "@/components/dashboard/run-history-table";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Activity, CreditCard } from "lucide-react";
import { CreditPurchaseModal } from "@/components/billing/credit-purchase-modal";

export default async function DashboardPage() {
    const session = await auth.api.getSession({
        headers: await headers() // Next.js 15 requires awaiting headers
    });

    if (!session) {
        redirect("/login");
    }

    // MVP: Just grab the first workspace
    const workspaces = await WorkspaceService.getUserWorkspaces(session.user.id);
    if (workspaces.length === 0) {
        return (
            <div className="container mx-auto p-8 text-center text-muted-foreground">
                <h2 className="text-2xl font-bold">No Workspace Found</h2>
                <p>Please create a workspace to get started.</p>
                {/* Should add a Create Workspace button here */}
            </div>
        )
    }

    const cookieStore = await cookies();
    const activeWorkspaceId = cookieStore.get("active-workspace")?.value;
    const activeWorkspace = workspaces.find(w => w.id === activeWorkspaceId) || workspaces[0];
    const runs = await ObservabilityService.getRecentRuns(activeWorkspace.id, 10);

    return (
        <div className="container mx-auto px-4 py-8 space-y-8">

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                    <div className="text-sm text-muted-foreground mt-1">
                        Workspace: <span className="font-semibold text-foreground">{activeWorkspace.name}</span>
                    </div>
                </div>
                <CreditPurchaseModal workspaceId={activeWorkspace.id} />
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Available Credits</CardTitle>
                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{activeWorkspace.wallet?.balance ?? 0}</div>
                        <p className="text-xs text-muted-foreground">
                            +0 added this month
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Recent Activity</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{runs.length}</div>
                        <p className="text-xs text-muted-foreground">
                            Runs in last 24h
                        </p>
                    </CardContent>
                </Card>
                {/* Placeholder for more metrics */}
            </div>

            {/* Main Content */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Execution History</h2>
                </div>
                <RunHistoryTable runs={runs} />
            </div>

        </div>
    );
}
