// This file will hold types related to n8n's internal JSON structure
// Documentation reference: https://docs.n8n.io/integrations/creating-nodes/

export interface N8nWorkflow {
    meta: {
        instanceId?: string;
    };
    nodes: N8nNode[];
    connections: N8nConnections;
}

export interface N8nNode {
    parameters: Record<string, any>;
    id: string;
    name: string;
    type: string;
    typeVersion: number;
    position: [number, number];
    webhookId?: string;
    credentials?: {
        [key: string]: {
            id: string;
            name?: string;
        };
    };
}

export interface N8nConnections {
    [nodeName: string]: {
        main: Array<Array<{
            node: string;
            type: string;
            index: number;
        }>>;
    };
}

// Our internal Contract Input mapping
export interface WorkflowExecutionInput {
    automationVersionId: string;
    inputs: Record<string, any>;
    credentials?: Record<string, string>; // Mapped credential IDs in n8n
}
