
export default function CreatorsDocsPage() {
    return (
        <div className="space-y-6">
            <h1>Creator Guide</h1>
            <p className="lead">
                Build potential, earn royalty. The Automesh Marketplace allows developers to monetize their
                automation expertise.
            </p>

            <h2>Publishing Process</h2>
            <ol>
                <li><strong>Develop</strong>: Build your automation in the Studio.</li>
                <li><strong>Contract</strong>: Define a rigorous Input/Output schema.</li>
                <li><strong>Verify</strong>: Run test cases to prove 100% success rate on expected inputs.</li>
                <li><strong>Publish</strong>: Submit to the Marketplace. The system performs a static analysis check.</li>
            </ol>

            <h2>Revenue Model</h2>
            <p>
                We believe in fair compensation. Creator payouts are calculated as:
            </p>
            <div className="p-4 bg-muted border rounded-md font-mono text-center">
                Creator Revenue = (Total Credits Spent * 70%) - Platform Fees
            </div>
            <ul>
                <li><strong>70%</strong> goes to YOU.</li>
                <li><strong>30%</strong> goes to Automesh (hosting, maintenance, payment processing).</li>
            </ul>

            <h2>Best Practices</h2>
            <ul>
                <li><strong>Small Scope</strong>: Do one thing well (e.g., "Extract Text from PDF").</li>
                <li><strong>Error Handling</strong>: Fail gracefully with helpful error messages defined in the Output Schema.</li>
                <li><strong>Documentation</strong>: Write clear descriptions of what inputs are required.</li>
            </ul>
        </div>
    );
}
