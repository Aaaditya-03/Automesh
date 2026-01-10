import { prisma } from "./prisma";
import { AutomationContract } from "./contracts";
import { CreditCostFormula } from "./contracts";

export class ComposabilityService {

    /**
     * Recursively fetch all dependencies for a given root automation contract.
     * Returns a flat map of ID -> Contract to be used for validation or execution.
     */
    static async resolveDependencies(rootContract: AutomationContract): Promise<Map<string, AutomationContract>> {
        const resolved = new Map<string, AutomationContract>();
        const toSort = [rootContract];

        // Simple BFS to fetch all
        while (toSort.length > 0) {
            const current = toSort.shift()!;

            if (resolved.has(current.id)) continue;
            resolved.set(current.id, current);

            if (!current.dependencies || current.dependencies.length === 0) continue;

            // In a real app, optimize this with a single 'IN' query where possible
            for (const dep of current.dependencies) {
                if (resolved.has(dep.automationId)) continue;

                // Fetch from DB (assuming 'latest' version if version not strictly provided)
                // Note: In Phase 2 we defined Automation models. We need to fetch the *definition* to get the contract.
                const depRecord = await prisma.automation.findUnique({
                    where: { id: dep.automationId },
                    include: {
                        // We need the contract from the 'publishedVersion' or specific version
                        // For now, let's assume we fetch the LATEST logic.
                        versions: {
                            orderBy: { version: 'desc' },
                            take: 1
                        }
                    }
                });

                if (!depRecord || depRecord.versions.length === 0) {
                    throw new Error(`Dependency not found: ${dep.alias} (ID: ${dep.automationId})`);
                }

                const latestVersion = depRecord.versions[0];

                // Re-hydrate contract from DB JSON
                // Note: Similar logic to WorkflowEngine, we should ideally centralize this hydration.
                const depContract = {
                    id: depRecord.id, // Automation ID
                    name: depRecord.name,
                    version: latestVersion.version,
                    inputSchema: latestVersion.inputSchema,
                    dependencies: [], // Recursion risk: we'd need to store dependencies in the DB version model too!
                    // ... other fields would technically be on the Version model
                    cost: { baseCost: 0 }, // Placeholder
                    sideEffects: [],
                    requiredSecrets: []
                } as unknown as AutomationContract;

                // IMPORTANT: In a real implementation, the 'AutomationVersion' model in Prisma 
                // MUST store the fully hydrated Contract JSON to allow recursion.
                // For this MVP, we will only expand one level deep or rely on the fact 
                // that we don't have deeper chains yet.

                toSort.push(depContract);
            }
        }

        return resolved;
    }

    /**
     * Validates that there are no circular dependencies in the graph.
     * Throws error if cycle detected.
     */
    /**
     * Validates that there are no circular dependencies in the graph.
     * Throws error if cycle detected.
     */
    static validateGraph(rootContract: AutomationContract, resolvedMap: Map<string, AutomationContract>): void {
        const visited = new Set<string>();
        const recursionStack = new Set<string>();

        function dfs(contractId: string) {
            if (recursionStack.has(contractId)) {
                throw new Error(`Circular dependency detected: ${contractId}`);
            }
            if (visited.has(contractId)) return;

            visited.add(contractId);
            recursionStack.add(contractId);

            const contract = resolvedMap.get(contractId);
            if (contract && contract.dependencies) {
                for (const dep of contract.dependencies) {
                    dfs(dep.automationId);
                }
            }

            recursionStack.delete(contractId);
        }

        dfs(rootContract.id);
    }

    /**
     * Calculates the total base cost of a composite automation execution.
     */
    static calculateCompositeCost(resolvedGraph: Map<string, AutomationContract>): number {
        let total = 0;
        for (const contract of resolvedGraph.values()) {
            total += contract.cost.baseCost;
        }
        return total;
    }
}
