
export default function ContractsDocsPage() {
    return (
        <div className="space-y-6">
            <h1>Automation Contracts</h1>
            <p className="lead">
                Contracts are the "Type System" of Automesh. They guarantee that an Automation receives
                exactly what it expects and returns exactly what it promises.
            </p>

            <h2>Why Contracts?</h2>
            <p>
                In traditional workflow automation (Zapier, n8n), data is often "baggage" passed loosely between steps.
                If a step changes its output format, downstream steps break silently.
                <strong>Contracts prevent this.</strong>
            </p>

            <h2>Structure of a Contract</h2>
            <div className="bg-zinc-950 p-4 rounded-md text-white font-mono text-sm">
                {`{
  // Unique Identifier
  id: "search-linkedin",
  version: "1.0.0",

  // Schema Definitions (Zod)
  inputSchema: z.object({
    email: z.string().email(),
    company: z.string().optional()
  }),
  outputSchema: z.object({
    linkedinUrl: z.string().url(),
    confidence: z.number().min(0).max(1)
  }),

  // Cost Definition
  pricing: {
    baseCost: 10, // Fixed credits
    costPerMs: 0.1 // Variable credits
  }
}`}
            </div>

            <h2>Validation Phases</h2>
            <ol>
                <li><strong>Static Validation</strong>: When you save an automation, the contract is checked for validity.</li>
                <li><strong>Runtime Input Validation</strong>: Before execution starts, inputs are validated against `inputSchema`.</li>
                <li><strong>Runtime Output Validation</strong>: After execution ends, the result is validated against `outputSchema`.</li>
            </ol>

            <blockquote className="border-l-4 border-primary pl-4 italic bg-muted p-2 rounded-r">
                "If it doesn't match the contract, it doesn't run."
            </blockquote>
        </div>
    );
}
