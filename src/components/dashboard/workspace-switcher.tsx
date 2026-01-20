"use client"

import * as React from "react"
import { Check, ChevronsUpDown, Building2, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from "@/components/ui/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { switchWorkspaceAction } from "@/actions/workspaces"
import { useRouter } from "next/navigation"

interface Workspace {
    id: string;
    name: string;
}

interface WorkspaceSwitcherProps {
    workspaces: Workspace[];
    activeWorkspaceId: string;
}

export function WorkspaceSwitcher({ workspaces, activeWorkspaceId }: WorkspaceSwitcherProps) {
    const [open, setOpen] = React.useState(false)
    const router = useRouter()

    const activeWorkspace = workspaces.find(w => w.id === activeWorkspaceId) || workspaces[0];

    const onSelect = async (workspaceId: string) => {
        setOpen(false);
        if (workspaceId === activeWorkspaceId) return;

        try {
            await switchWorkspaceAction(workspaceId);
            router.refresh(); // Refresh Server Components to pick up new cookie
            // Optionally redirect if on a workspace-specific subpage that might not exist?
            // For now, refreshing is safe.
        } catch (err) {
            console.error("Failed to switch", err);
        }
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-[200px] justify-between shadow-sm border-primary/20 bg-background/50 backdrop-blur-sm"
                >
                    <div className="flex items-center gap-2 truncate">
                        <div className="flex h-5 w-5 items-center justify-center rounded-sm bg-primary/10">
                            <Building2 className="h-3 w-3 text-primary" />
                        </div>
                        {activeWorkspace?.name || "Select Workspace"}
                    </div>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[200px] p-0">
                <Command>
                    <CommandInput placeholder="Search workspace..." />
                    <CommandList>
                        <CommandEmpty>No workspace found.</CommandEmpty>
                        <CommandGroup heading="My Workspaces">
                            {workspaces.map((framework) => (
                                <CommandItem
                                    key={framework.id}
                                    value={framework.name} // Command uses value for search filtering
                                    onSelect={() => onSelect(framework.id)}
                                    className="cursor-pointer"
                                >
                                    <Check
                                        className={cn(
                                            "mr-2 h-4 w-4",
                                            activeWorkspaceId === framework.id ? "opacity-100" : "opacity-0"
                                        )}
                                    />
                                    {framework.name}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                        <CommandSeparator />
                        <CommandGroup>
                            <CommandItem onSelect={() => router.push('/workspaces/new')} className="cursor-pointer">
                                <Plus className="mr-2 h-4 w-4" />
                                Create Workspace
                            </CommandItem>
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    )
}
