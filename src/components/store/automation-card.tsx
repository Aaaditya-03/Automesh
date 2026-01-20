import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Zap, ArrowRight, ShieldCheck } from "lucide-react";
import { AutomationContract } from "@/lib/contracts/contracts";

interface AutomationCardProps {
    automation: AutomationContract;
}

export function AutomationCard({ automation }: AutomationCardProps) {
    return (
        <Card className="group flex flex-col justify-between overflow-hidden border-border/50 bg-card/40 backdrop-blur-sm transition-all hover:border-primary/50 hover:bg-card/60 hover:shadow-2xl hover:shadow-primary/5">
            <CardHeader className="space-y-4">
                <div className="flex items-start justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <Zap className="h-6 w-6" />
                    </div>
                    <Badge variant="secondary" className="font-mono text-xs">
                        v{automation.version}
                    </Badge>
                </div>
                <div className="space-y-2">
                    <CardTitle className="line-clamp-1 text-lg group-hover:text-primary transition-colors">
                        {automation.name}
                    </CardTitle>
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                        Automated workflow that connects input sources to output destinations with strict type validation.
                    </p>
                </div>
            </CardHeader>

            <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                    {automation.sideEffects.slice(0, 2).map((effect) => (
                        <Badge key={effect} variant="outline" className="text-[10px] text-muted-foreground border-border/50">
                            {effect.replace('_', ' ')}
                        </Badge>
                    ))}
                    {automation.sideEffects.length > 2 && (
                        <Badge variant="outline" className="text-[10px] text-muted-foreground border-border/50">
                            +{automation.sideEffects.length - 2} more
                        </Badge>
                    )}
                </div>
            </CardContent>

            <CardFooter className="flex items-center justify-between border-t border-border/30 bg-muted/20 p-4">
                <div className="flex flex-col">
                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Cost</span>
                    <span className="font-mono font-bold text-primary">
                        {automation.cost.baseCost} Credits
                    </span>
                </div>
                <Link href={`/store/${automation.id}`}>
                    <Button size="sm" variant="ghost" className="group/btn gap-2 hover:bg-primary hover:text-primary-foreground">
                        View
                        <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                    </Button>
                </Link>
            </CardFooter>
        </Card>
    );
}
