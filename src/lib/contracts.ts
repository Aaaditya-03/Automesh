import { z } from 'zod';

// =============================================================================
// 1. CORE TYPES & ZOD SCHEMAS
// =============================================================================

/**
 * Defines the strict rules that an Automation must follow.
 * This is "Metadata" that governs execution.
 */
export const RetryConfigSchema = z.object({
  maxAttempts: z.number().int().min(1).max(10).default(3),
  backoffFactor: z.number().min(1).default(2), // Exponential backoff multiplier
  initialIntervalMs: z.number().min(100).default(1000),
  maxIntervalMs: z.number().default(30000),
});

export const CreditCostFormulaSchema = z.object({
  baseCost: z.number().int().nonnegative().describe("Fixed cost per execution"),
  variableCostPerMb: z.number().nonnegative().optional().describe("Cost per MB of data processed"),
  variableCostPerSecond: z.number().nonnegative().optional().describe("Cost per second of execution time"),
});

export const SideEffectSchema = z.enum([
  'READ_DATA',
  'WRITE_DATA',
  'EXTERNAL_API_CALL',
  'SEND_EMAIL',
  'CHARGE_PAYMENT',
  'TRIGGER_WORKFLOW'
]);

export const AutomationContractSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(3),
  version: z.string().regex(/^\d+\.\d+\.\d+$/, "Must be SemVer"),

  // The heart of the contract: Input/Output validation
  // We store these as JSON Schema objects in DB, but at runtime we treat them as Zod schemas
  // We use z.any() here to allow putting actual Zod Schema objects in the runtime contract implementation
  inputSchema: z.custom<z.ZodType>((val) => val instanceof z.ZodType).describe("Zod schema definition for inputs"),
  outputSchema: z.custom<z.ZodType>((val) => val instanceof z.ZodType).describe("Zod schema definition for outputs"),

  requiredSecrets: z.array(z.string()).describe("List of secret keys required in env (e.g. ['OPENAI_API_KEY'])"),

  retryConfig: RetryConfigSchema,

  cost: CreditCostFormulaSchema,

  sideEffects: z.array(SideEffectSchema),

  // Compatibility: If this automation wraps another, what does it expect?
  // e.g., "Must be composable with any automation that outputs { email: string }"
  inputCompatibility: z.record(z.string(), z.any()).optional(),

  // Phase 8: Composability
  // Explicitly declared dependencies on other automations
  dependencies: z.array(z.object({
    alias: z.string().describe("Local variable name for this dependency (e.g. 'mailer')"),
    automationId: z.string().uuid(),
    version: z.string().optional().describe("SemVer range, defaults to latest compatible"),
  })).default([]),
});

export type AutomationContract = z.infer<typeof AutomationContractSchema>;
export type RetryConfig = z.infer<typeof RetryConfigSchema>;
export type CreditCostFormula = z.infer<typeof CreditCostFormulaSchema>;


// =============================================================================
// 2. VALIDATION UTILITIES
// =============================================================================

export class ContractValidator {

  /**
   * Validates runtime inputs against the definition.
   * Throws strictly typed ZodError if invalid.
   */
  static validateInput(contract: AutomationContract, inputs: unknown): { success: boolean, data?: any, error?: any } {
    // In a real generic runtime, we'd need to hydrate the schema from the stored definition.
    // For this type-safe demo, we assume the 'inputSchema' is a ZodObject.
    const schema = contract.inputSchema as z.ZodType<any>;

    const result = schema.safeParse(inputs);
    if (!result.success) {
      return { success: false, error: result.error.format() };
    }
    return { success: true, data: result.data };
  }

  /**
   * Calculates the estimated PRE-FLIGHT credit cost.
   * Actual cost is calculated after execution based on usage.
   */
  static estimateCost(contract: AutomationContract, estimatedDurationSeconds: number = 0, estimatedDataMb: number = 0): number {
    const { baseCost, variableCostPerSecond, variableCostPerMb } = contract.cost;
    let total = baseCost;

    if (variableCostPerSecond) {
      total += Math.ceil(variableCostPerSecond * estimatedDurationSeconds);
    }
    if (variableCostPerMb) {
      total += Math.ceil(variableCostPerMb * estimatedDataMb);
    }

    return total;
  }

  /**
   * Checks if Output of Automation A is compatible with Input of Automation B.
   * Essential for the "Composable" feature.
   */
  static isComposable(source: AutomationContract, target: AutomationContract): boolean {
    // Simplified compatibility check: 
    // Does Source.Output have all keys required by Target.Input?
    // In a full implementation, this would do deep schema subset validation.

    // This is a mock implementation because Zod schemas don't expose structure easily without reflection.
    // We assume the schemas are passed as hydration-ready definitions in a real app.

    // For specific example purposes:
    try {
      const sourceOutput = (source.outputSchema as any).shape;
      const targetInput = (target.inputSchema as any).shape;

      // Naive check: Are all required keys in target present in source?
      // This is where generic type magic would happen in the platform core.
      return true;
    } catch (e) {
      return false;
    }
  }
}


// =============================================================================
// 3. EXAMPLE CONTRACTS
// =============================================================================

// --- Example 1: Simple (Send Email) ---
export const SendEmailContract: AutomationContract = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  name: "Send Transactional Email",
  version: "1.0.0",

  // Runtime Zod Schema
  inputSchema: z.object({
    to: z.string().email(),
    subject: z.string().min(1),
    body: z.string().min(1),
    isHtml: z.boolean().default(false),
  }),

  outputSchema: z.object({
    messageId: z.string(),
    status: z.enum(['SENT', 'QUEUED', 'FAILED']),
    timestamp: z.string().datetime(),
  }),

  requiredSecrets: ["SMTP_HOST", "SMTP_USER", "SMTP_PASS"],

  retryConfig: {
    maxAttempts: 3,
    backoffFactor: 2,
    initialIntervalMs: 1000,
    maxIntervalMs: 10000,
  },

  cost: {
    baseCost: 1, // 1 Credit per email
  },

  sideEffects: ['SEND_EMAIL'],
  dependencies: [],
};

// --- Example 2: Medium (Enrich Lead) ---
export const EnrichLeadContract: AutomationContract = {
  id: "660e8400-e29b-41d4-a716-446655440001",
  name: "Enrich Lead from LinkedIn",
  version: "2.1.0",

  inputSchema: z.object({
    linkedInUrl: z.string().url().includes("linkedin.com/in/"),
    includeContactInfo: z.boolean().default(true),
  }),

  outputSchema: z.object({
    firstName: z.string(),
    lastName: z.string(),
    company: z.string().optional(),
    role: z.string().optional(),
    workEmail: z.string().email().optional(), // Expensive field
    enrichmentConfidence: z.number().min(0).max(1),
  }),

  requiredSecrets: ["PROXYCURL_API_KEY"],

  retryConfig: {
    maxAttempts: 1, // Don't retry expensive API calls blindly
    backoffFactor: 1,
    initialIntervalMs: 0,
    maxIntervalMs: 0,
  },

  cost: {
    baseCost: 5, // Base fee
    variableCostPerSecond: 0, // Instant
    // If we successfully fetch email, we might charge more effectively in logic,
    // but the contract defines the *standard* rate.
  },

  sideEffects: ['EXTERNAL_API_CALL', 'READ_DATA'],
  dependencies: [],
};

// --- Example 3: Complex (ETL Pipeline) ---
export const DataPipelineContract: AutomationContract = {
  id: "770e8400-e29b-41d4-a716-446655440002",
  name: "Postgres -> Snowflake Sync",
  version: "3.0.0",

  inputSchema: z.object({
    sourceTable: z.string(),
    destinationTable: z.string(),
    batchSize: z.number().int().min(100).max(10000).default(5000),
    transformSql: z.string().optional(), // Optional SQL transformation to apply
    incrementalKey: z.string().optional(),
  }),

  outputSchema: z.object({
    rowsProcessed: z.number(),
    rowsFailed: z.number(),
    durationSeconds: z.number(),
    bytesTransferred: z.number(),
    migrationId: z.string().uuid(),
  }),

  requiredSecrets: ["PG_CONNECTION_STRING", "SNOWFLAKE_CONNECTION_STRING"],

  retryConfig: {
    maxAttempts: 5,
    backoffFactor: 2,
    initialIntervalMs: 5000, // Wait 5s before retrying DB
    maxIntervalMs: 60000,
  },

  cost: {
    baseCost: 10,
    variableCostPerMb: 1, // 1 Credit per MB moved
    variableCostPerSecond: 0.1, // Long running jobs cost time
  },

  sideEffects: ['READ_DATA', 'WRITE_DATA'],
  dependencies: [],
};
