
export default function DocsOverviewPage() {
    return (
        <div className="space-y-6">
            <h1>Architecture Overview</h1>
            <p className="lead">
                Automesh is a distributed, event-driven automation platform built on the concept of
                <strong> Contract-First Development</strong>.
            </p>

            <h2>High Level Design</h2>
            <div className="my-8 p-4 border rounded-lg bg-muted/40 text-center text-sm font-mono whitespace-pre">
                {`[Client] --(HTTPS)--> [Next.js App] --(gRPC/API)--> [Workflow Engine] --(Queue)--> [n8n Workers]
                                         |
                                         +--> [Postgres (Prisma)]
                                         |
                                         +--> [Redis (Updates/Credits)]`}
            </div>

            <p>
                The system consists of three main layers:
            </p>
            <ul>
                <li><strong>Control Plane</strong>: The Next.js application that handles Auth, Billing, Contract Management, and Observability.</li>
                <li><strong>Execution Plane</strong>: A serverless-style engine that hydrates n8n workflows with configuration and secrets at runtime.</li>
                <li><strong>Storage Plane</strong>: PostgreSQL for durable state (Runs, Users) and Redis for hot state (Credits, Rate Limits).</li>
            </ul>

            <h2>Key Concepts</h2>

            <h3>1. The Automation Contract</h3>
            <p>
                Every automation must define a strict input/output schema using Zod. This allows the system
                to validate data <em>before</em> it ever touches the execution engine.
            </p>

            <h3>2. The Credit Ledger</h3>
            <p>
                Automesh does not use subscriptions based on "seats". It uses a <strong>Consumption Model</strong>.
                Every execution costs credits based on its complexity and duration.
                If a workflow fails, you are still charged for the compute used, but retry policies help mitigate waste.
            </p>

            <h3>3. Composability</h3>
            <p>
                Automations can call other automations. This dependency graph is resolved at runtime,
                allowing for "Legos" style construction of complex logic from simple, verified blocks.
            </p>
        </div>
    );
}
