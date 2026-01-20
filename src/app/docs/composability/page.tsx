
export default function ComposabilityDocsPage() {
    return (
        <div className="space-y-6">
            <h1>Composability</h1>
            <p className="lead">
                "Small pieces, loosely joined." Automesh allows you to treat entire workflows as single function calls.
            </p>

            <h2>The Dependency Graph</h2>
            <p>
                When Automation A calls Automation B, a dependency link is created.
                The system resolves this graph before execution to:
            </p>
            <ul>
                <li>Detect usage cycles (A -&gt; B -&gt; A).</li>
                <li>Calculate total composite credit cost.</li>
                <li>Ensure all downstream contracts are valid.</li>
            </ul>

            <h2>Sub-Workflows</h2>
            <p>
                In the Builder, you can drag-and-drop any automation from the Marketplace into your canvas.
                It appears as a single node with inputs matching its `inputSchema` and outputs matching its `outputSchema`.
            </p>

            <h2>Versioning</h2>
            <p>
                Dependencies are pinned to specific <strong>Semantic Versions</strong>.
                If the creator of Automation B releases v2.0 (breaking change), your Automation A continues running on v1.0
                until you explicitly upgrade.
            </p>
        </div>
    );
}
