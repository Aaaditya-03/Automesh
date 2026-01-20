"use client"

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { RunStatus } from "@prisma/client"
import { formatDistanceToNow } from "date-fns" // We might need to install date-fns
import Link from "next/link"
import { ArrowRight, Clock, AlertCircle, Check } from "lucide-react"

// Minimal interface for the UI
interface RunSummary {
    id: string;
    status: RunStatus;
    startedAt: Date;
    durationMs: number | null;
    workflow: { name: string };
    automationVersion: { version: string };
}

export function RunHistoryTable({ runs }: { runs: RunSummary[] }) {
    return (
        <div className="rounded-md border border-border/50 bg-card/30 backdrop-blur-sm">
            <Table>
                <TableHeader>
                    <TableRow className="hover:bg-transparent">
                        <TableHead>Workflow</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Ran</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {runs.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                No runs found. Start an automation to see history here.
                            </TableCell>
                        </TableRow>
                    ) : (
                        runs.map((run) => (
                            <TableRow key={run.id} className="cursor-pointer hover:bg-muted/50 transition-colors">
                                <TableCell className="font-medium">
                                    <div className="flex flex-col">
                                        <span>{run.workflow.name}</span>
                                        <span className="text-xs text-muted-foreground">v{run.automationVersion.version}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <StatusBadge status={run.status} />
                                </TableCell>
                                <TableCell>
                                    {run.durationMs ? `${run.durationMs}ms` : '-'}
                                </TableCell>
                                <TableCell className="text-muted-foreground whitespace-nowrap">
                                    <div className="flex items-center gap-1.5" title={new Date(run.startedAt).toLocaleString()}>
                                        <Clock className="h-3 w-3" />
                                        {formatDistanceToNow(new Date(run.startedAt), { addSuffix: true })}
                                    </div>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Link href={`/dashboard/runs/${run.id}`}>
                                        <Button size="sm" variant="ghost">
                                            <ArrowRight className="h-4 w-4" />
                                        </Button>
                                    </Link>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    )
}

function StatusBadge({ status }: { status: RunStatus }) {
    switch (status) {
        case 'COMPLETED':
            return <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">Success</Badge>
        case 'FAILED':
            return <Badge variant="destructive">Failed</Badge>
        case 'RUNNING':
        case 'PENDING':
            return <Badge variant="secondary" className="animate-pulse">Running</Badge>
        default:
            return <Badge variant="outline">{status}</Badge>
    }
}
