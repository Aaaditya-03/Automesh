import { AutomationVersion } from "@prisma/client";
import { N8nWorkflow, N8nNode } from "./n8n-types";
import { ContractValidator, AutomationContract } from "./contracts";

export class WorkflowEngine {

    /**
     * Prepares an execution payload by injecting configuration into the Automation's code.
     * 
     * Strategy:
     * 1. Validate 'inputs' against the Contract Schema.
     * 2. Takes the stored 'definition' (which is a template n8n JSON).
     * 3. Injects values into a specific "Start" node or variables.
     */
    static async prepareExecutionPayload(
        version: AutomationVersion,
        inputs: Record<string, any>
    ): Promise<N8nWorkflow> {

        // 1. Re-hydrate Contract Types
        // In a real app we'd need better type narrowing here since Prisma returns Json
        const contract = {
            inputSchema: version.inputSchema,
        } as unknown as AutomationContract;

        // 2. Validate Inputs
        const validation = ContractValidator.validateInput(contract, inputs);
        if (!validation.success) {
            throw new Error(`Invalid inputs: ${JSON.stringify(validation.error)}`);
        }

        // 3. Hydrate Template
        // We assume version.definition IS the n8n JSON Structure
        let workflow = version.definition as unknown as N8nWorkflow;

        // CLONE to avoid mutating reference if cached
        workflow = JSON.parse(JSON.stringify(workflow));

        // 4. Injection Strategy: Find the "Manual Trigger" or "Webhook" node and inject defaults?
        // BETTER STRATEGY: n8n allows passing data when calling via API.
        // So we don't necessarily need to mutate the JSON structure itself, 
        // unless we are hardcoding values for a standalone run.

        // However, to make it robust, let's look for a "Start" node or specific "Set" nodes used for config.
        // For this MVP, we will rely on n8n's API "workflowData" feature primarily, 
        // but here we ensure the JSON is valid.

        if (!workflow.nodes || !Array.isArray(workflow.nodes)) {
            throw new Error("Invalid Automation Definition: Missing nodes array");
        }

        return workflow;
    }

    /**
     * Generates the API payload required to trigger n8n
     */
    static prepareN8nApiPayload(workflowJson: N8nWorkflow, verifiedInputs: Record<string, any>) {
        // When calling n8n API /webhook/..., we send inputs as body.
        // When calling n8n API /workflows/{id}/execute, we need to pass data differently.

        // For our "Serverless" model, we will likely use the "Manual Execution" API or a generic Webhook.
        return {
            workflowData: workflowJson, // If we are sending the whole workflow to run ad-hoc
            executionData: {
                // Passing inputs to the first node
                startData: verifiedInputs
            }
        };
    }
}
