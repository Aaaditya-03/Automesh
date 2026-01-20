
import { Shield } from "lucide-react";

export default function ReliabilityDocsPage() {
    return (
        <div className="space-y-6">
            <h1>Reliability & Guarantees</h1>
            <p className="lead">
                Automesh is designed for mission-critical workloads. We provide strict guarantees around
                execution, data integrity, and failure handling.
            </p>

            <h2>Execution Semantics</h2>
            <ul>
                <li><strong>At-Least-Once Delivery</strong>: Webhooks and scheduled triggers are guaranteed to generate an execution.</li>
                <li><strong>Idempotency</strong>: We treat the `providerPaymentId` and `event_id` as unique keys to prevent duplicate processing of financial transactions.</li>
            </ul>

            <h2>Retry Policy</h2>
            <p>
                Transient failures happen (e.g., Third-party API rate limits, Network blips).
            </p>
            <div className="overflow-x-auto">
                <table className="min-w-full border rounded-md text-sm text-left">
                    <thead className="bg-muted">
                        <tr>
                            <th className="p-2 border-b">Error Type</th>
                            <th className="p-2 border-b">Behavior</th>
                            <th className="p-2 border-b">Charge Policy</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td className="p-2 border-b font-mono">System Crash / OOM</td>
                            <td className="p-2 border-b">Auto-retry (Max 3 attempts)</td>
                            <td className="p-2 border-b text-green-600">Refunded automatically</td>
                        </tr>
                        <tr>
                            <td className="p-2 border-b font-mono">Timeout (External)</td>
                            <td className="p-2 border-b">No Retry (unless configured)</td>
                            <td className="p-2 border-b">Charged for duration</td>
                        </tr>
                        <tr>
                            <td className="p-2 border-b font-mono">Logic / Validation Error</td>
                            <td className="p-2 border-b">Fail Immediately</td>
                            <td className="p-2 border-b">Charged for duration</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <h2>SLA (Service Level Agreement)</h2>
            <p>
                For <strong>Enterprise</strong> workspaces, we offer a 99.9% uptime SLA for the Execution Plane.
                If we fail to meet this, you are eligible for Service Credits equal to 10x the downtime duration.
            </p>
        </div>
    );
}
