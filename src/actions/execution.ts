'use server';

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { WorkflowEngine } from "@/lib/workflow-engine";
import { revalidatePath } from "next/cache";

export async function executeWorkflowAction(workflowId: string, inputs: Record<string, any>) {
    const session = await auth.api.getSession({
        headers: await headers()
    });

    if (!session) {
        return { success: false, error: "Unauthorized" };
    }

    const workflow = await prisma.workflow.findUnique({
        where: { id: workflowId },
        include: {
            automationVersion: true,
            workspace: true // Needed for wallet check
        }
    });

    if (!workflow) return { success: false, error: "Workflow not found" };

    // Verify Access
    const membership = await prisma.workspaceMember.findUnique({
        where: { userId_workspaceId: { userId: session.user.id, workspaceId: workflow.workspaceId } }
    });
    if (!membership) return { success: false, error: "Access Denied" };

    try {
        const run = await WorkflowEngine.executeWorkflow(workflow, inputs);

        revalidatePath(`/dashboard/workflows/${workflowId}`);
        revalidatePath(`/dashboard`); // Update credits on dashboard

        return { success: true, runId: run.id };
    } catch (e: any) {
        return { success: false, error: e.message };
    }
}
