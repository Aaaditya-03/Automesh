
export default function CreditsDocsPage() {
    return (
        <div className="space-y-6">
            <h1>Credits & Billing</h1>
            <p className="lead">
                Automesh operates on a prepaid credit model. Credits are a universal currency for
                compute, storage, and API calls within the ecosystem.
            </p>

            <h2>The Cost Formula</h2>
            <p>The cost of a single execution is calculated as:</p>
            <div className="p-4 bg-muted border rounded-md font-mono text-center">
                Total Cost = Base Cost + (Duration_ms * Cost_Per_ms)
            </div>

            <h3>1. Base Cost</h3>
            <p>
                This is the entry price defined by the Automation Creator.
                It covers the intrinsic value of the logic (e.g., access to a proprietary database or algorithm).
            </p>

            <h3>2. Compute Cost</h3>
            <p>
                Variable cost based on execution time.
                <br />
                <strong>Standard Rate:</strong> 1 Credit per 100ms.
            </p>

            <h2>Wallet & Top-ups</h2>
            <p>
                Credits are stored in your Workspace Wallet. You can top up via the Dashboard using Razorpay/Stripe.
                Alerts are sent when your balance drops below 1,000 Credits.
            </p>

            <h2>Refund Policy</h2>
            <p>
                If an automation fails due to a <strong>System Error</strong> (e.g., Worker Crash), credits are automatically refunded.
                If it fails due to <strong>User Error</strong> (e.g., Invalid Input, External API Error), credits are consumed to cover the compute time used.
            </p>
        </div>
    );
}
