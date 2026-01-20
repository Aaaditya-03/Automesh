'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Play, Loader2 } from "lucide-react";
import { executeWorkflowAction } from "@/actions/execution"; // We will create this
import { Textarea } from "@/components/ui/textarea"; // Assuming present or will use basic textarea

export function RunWorkflowForm({ workflowId, inputSchema }: { workflowId: string, inputSchema?: any }) {
    const [isLoading, setIsLoading] = useState(false);
    const [inputs, setInputs] = useState(JSON.stringify(generateDefaultInputs(inputSchema), null, 2));
    const [result, setResult] = useState<string | null>(null);

    async function handleRun() {
        setIsLoading(true);
        setResult(null);
        try {
            const parsedInputs = JSON.parse(inputs);
            const res = await executeWorkflowAction(workflowId, parsedInputs);
            if (res.success) {
                setResult("Success! Check Run History.");
            } else {
                setResult("Error: " + res.error);
            }
        } catch (e: any) {
            setResult("JSON Error: " + e.message);
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="space-y-4">
            <div>
                <label className="text-sm font-medium mb-1 block">Execution Inputs (JSON)</label>
                <textarea
                    className="w-full h-32 p-2 border rounded-md font-mono text-sm bg-background text-foreground"
                    value={inputs}
                    onChange={(e) => setInputs(e.target.value)}
                />
            </div>

            <Button onClick={handleRun} disabled={isLoading} className="w-full">
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}
                Run Now (1 Credit)
            </Button>

            {result && (
                <div className={`text-sm p-3 rounded rounded-md ${result.startsWith("Success") ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100" : "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-100"}`}>
                    {result}
                </div>
            )}
        </div>
    );
}

function generateDefaultInputs(schema?: any) {
    if (!schema) return {};
    // Rudimentary mock generation
    const mock: any = {};
    Object.keys(schema).forEach(key => {
        mock[key] = "test-value";
    });
    return mock;
}
