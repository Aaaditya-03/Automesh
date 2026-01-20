"use client"

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CreditCostFormula } from "@/lib/contracts/contracts";
import { Zap, Database, Server, CheckCircle, ArrowRight, Coins } from "lucide-react";
import { cn } from "@/lib/utils";

interface SandboxVisualizerProps {
    cost: CreditCostFormula;
    steps?: string[]; // Optional custom steps
}

export function SandboxVisualizer({ cost, steps = ["Input Validation", "Core Logic Execution", "Output Transformation"] }: SandboxVisualizerProps) {
    const [activeStep, setActiveStep] = useState(0);
    const [currentCredits, setCurrentCredits] = useState(0);
    const [isComplete, setIsComplete] = useState(false);

    // Animation loop
    useEffect(() => {
        let stepInterval: NodeJS.Timeout;
        let resetTimeout: NodeJS.Timeout;

        const runSimulation = () => {
            setIsComplete(false);
            setActiveStep(0);
            setCurrentCredits(0);

            let step = 0;
            stepInterval = setInterval(() => {
                step++;
                if (step <= steps.length) {
                    setActiveStep(step);
                    // Simulate variable cost adding up
                    setCurrentCredits(prev => prev + Math.ceil(cost.baseCost / steps.length));
                } else {
                    clearInterval(stepInterval);
                    setIsComplete(true);
                    setCurrentCredits(cost.baseCost); // Ensure total matches

                    // Auto Reset after delay
                    resetTimeout = setTimeout(() => {
                        runSimulation();
                    }, 4000);
                }
            }, 1500); // 1.5s per step
        };

        runSimulation();

        return () => {
            clearInterval(stepInterval);
            clearTimeout(resetTimeout);
        };
    }, [cost, steps]);

    return (
        <div className="relative w-full overflow-hidden rounded-xl border border-border/50 bg-black/40 p-8 backdrop-blur-xl">
            {/* Background Grid Effect (Local to component) */}
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:14px_14px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <h3 className="text-sm font-mono font-semibold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                    <Server className="h-4 w-4" />
                    Execution Sandbox
                </h3>
                <motion.div
                    animate={{ scale: isComplete ? 1.1 : 1 }}
                    className={cn(
                        "flex items-center gap-2 px-3 py-1 rounded-full border transition-colors duration-500",
                        isComplete ? "bg-green-500/10 border-green-500/50 text-green-500" : "bg-primary/10 border-primary/20 text-primary"
                    )}
                >
                    <Coins className="h-4 w-4" />
                    <span className="font-mono font-bold">{currentCredits} Credits</span>
                </motion.div>
            </div>

            {/* Pipeline Visualization */}
            <div className="relative flex items-center justify-between px-4">

                {/* Connecting Line */}
                <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-border/30 -z-0">
                    <motion.div
                        className="h-full bg-primary shadow-[0_0_15px_rgba(var(--primary)_/_0.5)]"
                        initial={{ width: "0%" }}
                        animate={{ width: `${(activeStep / steps.length) * 100}%` }}
                        transition={{ duration: 0.5, ease: "linear" }}
                    />
                </div>

                {/* Steps */}
                {steps.map((stepLabel, index) => {
                    const isActive = index < activeStep;
                    const isCurrent = index === activeStep - 1;

                    return (
                        <div key={stepLabel} className="relative z-10 flex flex-col items-center gap-4">
                            <motion.div
                                className={cn(
                                    "flex h-12 w-12 items-center justify-center rounded-full border-2 bg-background transition-all duration-300",
                                    isActive ? "border-primary text-primary shadow-[0_0_20px_rgba(var(--primary)_/_0.3)]" : "border-muted text-muted-foreground",
                                    isCurrent && "scale-110 ring-4 ring-primary/20"
                                )}
                                initial={false}
                                animate={isActive ? { scale: [1, 1.2, 1] } : {}}
                            >
                                {index === 0 && <Database className="h-5 w-5" />}
                                {index === 1 && <Zap className="h-5 w-5" />}
                                {index === 2 && <CheckCircle className="h-5 w-5" />}
                            </motion.div>

                            <div className="absolute -bottom-10 w-32 text-center">
                                <p className={cn(
                                    "text-xs font-mono font-medium transition-colors duration-300",
                                    isActive ? "text-foreground" : "text-muted-foreground"
                                )}>
                                    {stepLabel}
                                </p>
                            </div>

                            {/* Packet Animation */}
                            <AnimatePresence>
                                {isCurrent && (
                                    <motion.div
                                        className="absolute -top-8 text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded border border-primary/20"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                    >
                                        Running...
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    )
                })}
            </div>

            {/* Completion Status */}
            <div className="h-16 mt-12 flex items-center justify-center">
                <AnimatePresence mode="wait">
                    {isComplete ? (
                        <motion.div
                            key="complete"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex items-center gap-2 text-green-500 font-bold"
                        >
                            <CheckCircle className="h-5 w-5" />
                            <span>Execution Successful</span>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="processing"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="text-muted-foreground text-sm font-mono animate-pulse"
                        >
                            Processing Logic Node...
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

        </div>
    );
}
