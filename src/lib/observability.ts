import { prisma } from "./prisma";
import { RunStatus, LogLevel } from "@prisma/client";

export class ObservabilityService {

    /**
     * Get recent runs for a specific workspace.
     */
    static async getRecentRuns(workspaceId: string, limit: number = 20) {
        return await prisma.workflowRun.findMany({
            where: {
                workflow: {
                    workspaceId: workspaceId
                }
            },
            orderBy: { startedAt: 'desc' },
            take: limit,
            include: {
                workflow: {
                    select: { name: true }
                },
                automationVersion: {
                    select: { version: true }
                }
            }
        });
    }

    /**
     * Get full details for a single run.
     */
    static async getRunDetails(runId: string) {
        return await prisma.workflowRun.findUnique({
            where: { id: runId },
            include: {
                workflow: true,
                logs: {
                    orderBy: { timestamp: 'asc' }
                },
                creditTransaction: true
            }
        });
    }

    /**
     * Ingest logs and update status for a run.
     * Typically called by the execution engine via API.
     */
    static async updateRunStatus(
        runId: string,
        status: RunStatus,
        payload: {
            output?: any,
            error?: any,
            durationMs?: number,
            creditsConsumed?: number,
            logs?: { level: LogLevel, message: string, timestamp?: Date }[]
        }
    ) {
        return await prisma.$transaction(async (tx) => {
            // 1. Update Run
            const run = await tx.workflowRun.update({
                where: { id: runId },
                data: {
                    status,
                    completedAt: new Date(),
                    durationMs: payload.durationMs,
                    outputSnapshot: payload.output ?? undefined,
                    error: payload.error ?? undefined,
                    creditsConsumed: payload.creditsConsumed ?? 0,
                    logs: {
                        create: payload.logs?.map(l => ({
                            level: l.level,
                            message: l.message,
                            timestamp: l.timestamp || new Date() // Allow backdating if provided
                        }))
                    }
                }
            });

            // 2. If credits consumed > 0, we might need to verify the transaction existed or create a settlement?
            // In Phase 4, we deduct credits *atomically* at start? 
            // OR do we deduct estimated at start and settle at end?
            // For now, we assume the Credit Logic in Phase 4 handles the deduction, 
            // and this field is just for record keeping or refunding usage if efficient.

            // Let's assume 'creditsConsumed' here is just reporting what happened.

            return run;
        });
    }
}
