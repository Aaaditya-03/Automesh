
// Pure Types - NO IMPORTS FROM ZOD OR PRISMA
// This file is safe to import anywhere.

export type SideEffect =
    | 'READ_DATA'
    | 'WRITE_DATA'
    | 'EXTERNAL_API_CALL'
    | 'SEND_EMAIL'
    | 'CHARGE_PAYMENT'
    | 'TRIGGER_WORKFLOW';

export interface AutomationContract {
    id: string;
    name: string;
    version: string;

    // Runtime Schemas (Untyped to prevent recursion)
    inputSchema: any;
    outputSchema: any;

    requiredSecrets: string[];
    retryConfig: RetryConfig;
    cost: CreditCostFormula;
    sideEffects: SideEffect[];

    inputCompatibility?: Record<string, any>;

    dependencies: {
        alias: string;
        automationId: string;
        version?: string;
    }[];
}

export interface RetryConfig {
    maxAttempts: number;
    backoffFactor: number;
    initialIntervalMs: number;
    maxIntervalMs: number;
}

export interface CreditCostFormula {
    baseCost: number;
    variableCostPerMb?: number;
    variableCostPerSecond?: number;
}
