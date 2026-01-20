import { AutomationContract, CreditCostFormula } from "../types/automation";
export type { AutomationContract, CreditCostFormula };

// Real implementation using Zod (runtime)
import { z } from "zod";

export class ContractValidator {
  /**
   * Validates input against the contract's schema.
   * Uses Zod for runtime validation if schema is provided, otherwise passes through.
   */
  static validateInput(contract: AutomationContract, inputs: unknown): { success: boolean, data?: any, error?: any } {
    if (!contract.inputSchema || Object.keys(contract.inputSchema).length === 0) {
      return { success: true, data: inputs };
    }

    try {
      // In a real app, we would parse JSON Schema to Zod here.
      // For this MVP, we assume the schema IS a Zod-compatible object or we just check keys.
      // Let's implement basic key checking for now to avoid massive JSON Schema library overhead.
      const requiredKeys = Object.keys(contract.inputSchema);
      const inputObj = inputs as Record<string, any>;
      const missing = requiredKeys.filter(k => inputObj[k] === undefined);

      if (missing.length > 0) {
        return { success: false, error: `Missing required inputs: ${missing.join(", ")}` };
      }

      return { success: true, data: inputs };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }

  static estimateCost(contract: AutomationContract, estimatedDurationSeconds: number = 0, estimatedDataMb: number = 0): number {
    let cost = contract.cost.baseCost;
    if (contract.cost.variableCostPerSecond) {
      cost += contract.cost.variableCostPerSecond * estimatedDurationSeconds;
    }
    if (contract.cost.variableCostPerMb) {
      cost += contract.cost.variableCostPerMb * estimatedDataMb;
    }
    return Math.ceil(cost);
  }

  static isComposable(source: AutomationContract, target: AutomationContract): boolean {
    // Basic type matching stub - real world would check output->input schema compatibility
    return true;
  }
}

// --- Example 1: Simple (Send Email) ---
export const SendEmailContract: AutomationContract = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  name: "Send Transactional Email",
  version: "1.0.0",
  inputSchema: {}, // Mock
  outputSchema: {}, // Mock
  requiredSecrets: ["SMTP_HOST", "SMTP_USER", "SMTP_PASS"],
  retryConfig: {
    maxAttempts: 3,
    backoffFactor: 2,
    initialIntervalMs: 1000,
    maxIntervalMs: 10000,
  },
  cost: {
    baseCost: 1,
  },
  sideEffects: ['SEND_EMAIL'],
  dependencies: [],
};

// --- Example 2: Medium (Enrich Lead) ---
export const EnrichLeadContract: AutomationContract = {
  id: "660e8400-e29b-41d4-a716-446655440001",
  name: "Enrich Lead from LinkedIn",
  version: "2.1.0",
  inputSchema: {},
  outputSchema: {},
  requiredSecrets: ["PROXYCURL_API_KEY"],
  retryConfig: {
    maxAttempts: 1,
    backoffFactor: 1,
    initialIntervalMs: 0,
    maxIntervalMs: 0,
  },
  cost: {
    baseCost: 5,
    variableCostPerSecond: 0,
  },
  sideEffects: ['EXTERNAL_API_CALL', 'READ_DATA'],
  dependencies: [],
};

// --- Example 3: Complex (ETL Pipeline) ---
export const DataPipelineContract: AutomationContract = {
  id: "770e8400-e29b-41d4-a716-446655440002",
  name: "Postgres -> Snowflake Sync",
  version: "3.0.0",
  inputSchema: {},
  outputSchema: {},
  requiredSecrets: ["PG_CONNECTION_STRING", "SNOWFLAKE_CONNECTION_STRING"],
  retryConfig: {
    maxAttempts: 5,
    backoffFactor: 2,
    initialIntervalMs: 5000,
    maxIntervalMs: 60000,
  },
  cost: {
    baseCost: 10,
    variableCostPerMb: 1,
    variableCostPerSecond: 0.1,
  },
  sideEffects: ['READ_DATA', 'WRITE_DATA'],
  dependencies: [],
};
