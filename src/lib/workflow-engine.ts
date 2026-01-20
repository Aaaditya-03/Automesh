
import { AutomationVersion, Workflow, WorkflowRun } from "@prisma/client";
import { N8nWorkflow } from "./n8n-types";
import { ContractValidator } from "./contracts/contracts";
import { CreditService } from "./credits";
import { prisma } from "./prisma";

export class WorkflowEngine {

    /**
     * Prepares parameters for execution.
     * Validates inputs against schema.
     */
    static async prepareExecutionPayload(
        version: AutomationVersion,
        inputs: Record<string, any>
    ): Promise<{ success: boolean; data?: any; error?: string }> {
        // 1. Cast definitions to Contract-like structure for Validator
        // In a real app, we'd map this properly or store schemas separately
        const contractLike = {
            inputSchema: version.inputSchema as any,
            cost: { baseCost: 1 } as any // Default if not found
        };

        const validation = ContractValidator.validateInput(contractLike as any, inputs);
        if (!validation.success) {
            return { success: false, error: validation.error };
        }

        return { success: true, data: validation.data };
    }

    /**
     * THE CORE: Executives a workflow.
     * 1. Validates
     * 2. Deducts Credits
     * 3. Simulates Execution
     * 4. Logs Result
     */
    static async executeWorkflow(
        workflow: Workflow & { automationVersion: AutomationVersion, workspace: { id: string } },
        inputs: Record<string, any>
    ): Promise<WorkflowRun> {

        // 1. Validate
        const validation = await this.prepareExecutionPayload(workflow.automationVersion, inputs);
        if (!validation.success) {
            throw new Error(`Input Validation Failed: ${validation.error}`);
        }

        // 2. Calculate Cost (Simplistic for now)
        // Ideally we fetch the 'Automation' to get the cost formula, but let's assume base cost 
        // For MVP, simplistic cost of 1 credit per run
        const cost = 1;

        // 3. Deduct Credits (Atomically)
        try {
            await CreditService.deductCredits(
                workflow.workspaceId,
                cost,
                `Run Workflow: ${workflow.name}`,
                { workflowId: workflow.id, versionId: workflow.automationVersionId }
            );
        } catch (e: any) {
            throw new Error(`Execution Denied: ${e.message}`); // Likely "Insufficient credits"
        }

        // 4. Create Run Record (PENDING)
        const run = await prisma.workflowRun.create({
            data: {
                workflowId: workflow.id,
                automationVersionId: workflow.automationVersionId,
                status: 'RUNNING',
                inputSnapshot: inputs,
                creditsConsumed: cost
            }
        });

        // 5. Simulate Execution (Wait 1s, then succeed)
        // In Prod, this would push to a Queue (BullMQ) -> Worker -> n8n
        await new Promise(resolve => setTimeout(resolve, 1000));

        // 6. Complete Run
        const completedRun = await prisma.workflowRun.update({
            where: { id: run.id },
            data: {
                status: 'COMPLETED',
                completedAt: new Date(),
                durationMs: 1000,
                outputSnapshot: {
                    success: true,
                    message: "Workflow executed successfully (simulated)",
                    timestamp: new Date().toISOString()
                }
            }
        });

        return completedRun;
    }

    static prepareN8nApiPayload(workflowJson: N8nWorkflow, verifiedInputs: Record<string, any>) {
        return {
            workflowData: workflowJson,
            executionData: { startData: verifiedInputs }
        };
    }
}
