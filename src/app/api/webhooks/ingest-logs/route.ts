import { NextRequest, NextResponse } from "next/server";
import { ObservabilityService } from "@/lib/observability";
import { z } from "zod";
import { RunStatus, LogLevel } from "@prisma/client";

// Secure this endpoint!
const INGEST_SECRET = process.env.INGEST_SECRET || "automesh-internal-secret";

const ingestSchema = z.object({
    runId: z.string().uuid(),
    status: z.nativeEnum(RunStatus),
    output: z.any().optional(),
    error: z.any().optional(),
    durationMs: z.number().int().optional(),
    creditsConsumed: z.number().int().optional(),
    logs: z.array(z.object({
        level: z.nativeEnum(LogLevel),
        message: z.string(),
        timestamp: z.string().datetime().optional()
    })).optional()
});

export async function POST(req: NextRequest) {
    // 1. Security Check
    const authHeader = req.headers.get("x-automesh-secret");
    if (authHeader !== INGEST_SECRET) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();
        const parsed = ingestSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.format() }, { status: 400 });
        }

        const { runId, status, output, error, durationMs, creditsConsumed, logs } = parsed.data;

        // Convert log timestamps from string to Date
        const formattedLogs = logs?.map(l => ({
            ...l,
            timestamp: l.timestamp ? new Date(l.timestamp) : undefined
        }));

        await ObservabilityService.updateRunStatus(runId, status, {
            output,
            error,
            durationMs,
            creditsConsumed,
            logs: formattedLogs
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Ingest Error:", error);
        return NextResponse.json({ error: "Internal Error" }, { status: 500 });
    }
}
