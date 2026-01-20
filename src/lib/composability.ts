
// Empty file to debug TSC Stack Overflow
export class ComposabilityService {
    static async resolveDependencies(c: any): Promise<any> { return new Map(); }
    static validateGraph(c: any, m: any): void { }
    static calculateCompositeCost(m: any): number { return 0; }
}
