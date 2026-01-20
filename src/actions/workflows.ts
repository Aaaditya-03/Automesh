'use server';

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function createWorkflowAction(formData: FormData) {
    const session = await auth.api.getSession({
        headers: await headers()
    });

    if (!session) {
        throw new Error("Unauthorized");
    }

    const name = formData.get("name") as string;
    const automationVersionId = formData.get("automationId") as string;
    const workspaceId = formData.get("workspaceId") as string;
    const environment = formData.get("environment") as any;

    if (!name || !automationVersionId || !workspaceId) {
        throw new Error("Missing required fields");
    }

    // Verify workspace access (Security)
    const membership = await prisma.workspaceMember.findUnique({
        where: { userId_workspaceId: { userId: session.user.id, workspaceId } }
    });

    if (!membership) {
        throw new Error("Access Denied to Workspace");
    }

    await prisma.workflow.create({
        data: {
            workspaceId,
            automationVersionId,
            name,
            environment: environment || 'PROD',
            config: {}, // Empty init config
            isEnabled: true
        }
    });

    revalidatePath(`/dashboard/workflows`);
    redirect(`/dashboard/workflows`);
}
