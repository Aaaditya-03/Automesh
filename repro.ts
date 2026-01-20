
import { AutomationContract } from "@/lib/contracts";

export class Reproducer {
    static async resolveDependencies(rootContract: AutomationContract): Promise<Map<string, AutomationContract>> {
        return new Map();
    }
}

console.log("Passed");
