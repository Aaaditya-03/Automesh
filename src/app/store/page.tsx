import { AutomationCard } from "@/components/store/automation-card";
import { SendEmailContract, EnrichLeadContract, DataPipelineContract } from "@/lib/contracts/contracts";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export default function StorePage() {
    // In a real app, fetch these from DB via Server Action or API
    const automations = [
        SendEmailContract,
        EnrichLeadContract,
        DataPipelineContract
    ];

    return (
        <div className="container mx-auto px-4 py-8 space-y-8">
            {/* Header & Filter */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Marketplace</h1>
                    <p className="text-muted-foreground">Browse and discover verified automation logic.</p>
                </div>

                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search automations..." className="pl-10 bg-background/50 backdrop-blur-sm" />
                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {automations.map((automation) => (
                    <AutomationCard key={automation.id} automation={automation} />
                ))}
            </div>
        </div>
    );
}
