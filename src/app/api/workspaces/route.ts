import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { WorkspaceService } from "@/lib/workspaces";
import { z } from "zod";

const createSchema = z.object({
    name: z.string().min(3),
    slug: z.string().min(3).regex(/^[a-z0-9-]+$/),
});

export async function POST(req: NextRequest) {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();
        const parsed = createSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.name }, { status: 400 });
        }

        const workspace = await WorkspaceService.createWorkspace(session.user.id, parsed.data.name, parsed.data.slug);
        return NextResponse.json(workspace);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: error }, { status: 400 });
        }
        return NextResponse.json({ error: "Failed to create workspace" }, { status: 500 });
    }
}

export async function GET(req: NextRequest) {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const workspaces = await WorkspaceService.getUserWorkspaces(session.user.id);
    return NextResponse.json(workspaces);
}
