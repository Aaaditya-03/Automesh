"use server"

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";

export async function switchWorkspaceAction(workspaceId: string) {
    const session = await auth.api.getSession({
        headers: await headers()
    });

    if (!session) {
        throw new Error("Unauthorized");
    }

    // Verify membership
    const membership = await prisma.workspaceMember.findUnique({
        where: {
            userId_workspaceId: {
                userId: session.user.id,
                workspaceId: workspaceId
            }
        }
    });

    if (!membership) {
        throw new Error("Access Denied to this workspace");
    }

    // Set Cookie
    (await cookies()).set("active-workspace", workspaceId, {
        path: "/",
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        maxAge: 60 * 60 * 24 * 30 // 30 days
    });

    // We can't easily revalidate everything generically, but we can redirect to dashboard root
    // or just revalidate the current path if we knew it.
    // Ideally, the client calls this and then router.refresh()
}
