import { ComposabilityService } from "../src/lib/composability";
import { AutomationContract } from "../src/lib/types/automation";
import { z } from "zod";

// --- MOCK DATA ---
const BaseContract: AutomationContract = {
    id: "base",
    name: "Base",
    version: "1.0.0",
    inputSchema: z.object({}),
    outputSchema: z.object({}),
    cost: { baseCost: 10 },
    retryConfig: { maxAttempts: 1, backoffFactor: 1, initialIntervalMs: 0, maxIntervalMs: 0 },
    sideEffects: [],
    dependencies: [],
    requiredSecrets: []
};

const ChildA: AutomationContract = {
    ...BaseContract,
    id: "child-a",
    name: "Child A",
    cost: { baseCost: 5 },
    dependencies: []
};

const ChildB: AutomationContract = {
    ...BaseContract,
    id: "child-b",
    name: "Child B",
    cost: { baseCost: 5 },
    dependencies: [
        { alias: "callA", automationId: "child-a" }
    ]
};

const Parent: AutomationContract = {
    ...BaseContract,
    id: "parent",
    name: "Parent",
    cost: { baseCost: 20 },
    dependencies: [
        { alias: "callB", automationId: "child-b" }
    ]
};

const CycleParent: AutomationContract = {
    ...BaseContract,
    id: "cycle-parent",
    name: "Cycle Parent",
    dependencies: [
        { alias: "callSelf", automationId: "cycle-parent" }
    ]
};

console.log("--- TEST: Composability Logic ---");

// Test 1: Cost
try {
    console.log("1. Testing Graph Cost Calculation...");
    const validMap = new Map<string, AutomationContract>();
    validMap.set(Parent.id, Parent);
    validMap.set(ChildB.id, ChildB);
    validMap.set(ChildA.id, ChildA);

    const totalCost = ComposabilityService.calculateCompositeCost(validMap);
    if (totalCost === 30) {
        console.log("✅ Cost Calculation Correct (20 + 5 + 5 = 30)");
    } else {
        console.error(`❌ Cost Calculation Failed. Expected 30, got ${totalCost}`);
    }
} catch (e) { console.error(e); }

// Test 2: Simple Cycle
try {
    console.log("2. Testing Cycle Detection (Self-Reference)...");
    const cycleMap = new Map<string, AutomationContract>();
    cycleMap.set(CycleParent.id, CycleParent);

    ComposabilityService.validateGraph(CycleParent, cycleMap);
    console.error("❌ Cycle Detection Failed. Should have thrown error.");
} catch (e: any) {
    if (e.message.includes("Circular dependency")) {
        console.log("✅ Cycle Detected correctly: " + e.message);
    } else {
        console.error("❌ Unexpected Error: " + e.message);
    }
}

// Test 3: Deep Cycle
try {
    console.log("3. Testing Deep Cycle (A->B->A)...");
    const DeepA = { ...ChildA, dependencies: [{ alias: "b", automationId: "child-b" }] };
    const DeepB = { ...ChildB, dependencies: [{ alias: "a", automationId: "child-a" }] };

    const deepCycleMap = new Map<string, AutomationContract>();
    deepCycleMap.set("child-a", DeepA);
    deepCycleMap.set("child-b", DeepB);

    ComposabilityService.validateGraph(DeepA, deepCycleMap);
    console.error("❌ Deep Cycle Detection Failed.");
} catch (e: any) {
    if (e.message.includes("Circular dependency")) {
        console.log("✅ Deep Cycle Detected correctly: " + e.message);
    } else {
        console.error("❌ Unexpected Error in Deep Cycle: " + e.message);
    }
}
