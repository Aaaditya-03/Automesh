"use client"

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter
} from "@/components/ui/dialog"; // Ensure these exist in your shadcn setup (if not I'll use simple div/modal)
// I will assume standard shadcn dialog structure.
import { useRazorpay } from "./razorpay-loader";
import { buyCreditsAction } from "@/app/actions/billing";
import { Loader2, CreditCard } from "lucide-react";
import { toast } from "sonner"; // Assuming sonner or useToast is available, if not I'll just console log

// Types for window.Razorpay
declare global {
    interface Window {
        Razorpay: any;
    }
}

const CREDIT_PACKS = [
    { credits: 500, price: 500, label: "Starter" }, // 500 Credits for ₹500 (1:1 is expensive? Layout logic later)
    { credits: 1000, price: 900, label: "Pro" }, // Discounted
    { credits: 5000, price: 4000, label: "Enterprise" }
];

interface Props {
    workspaceId: string;
}

export function CreditPurchaseModal({ workspaceId }: Props) {
    const isRazorpayLoaded = useRazorpay();
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const handlePurchase = async (pack: typeof CREDIT_PACKS[0]) => {
        if (!isRazorpayLoaded) {
            alert("Payment SDK not loaded yet. Please wait.");
            return;
        }

        setLoading(true);

        try {
            // 1. Create Order on Server
            // Price must be in paise
            const priceInPaise = pack.price * 100;
            const res = await buyCreditsAction(workspaceId, pack.credits, priceInPaise);

            if (!res.success || !res.order) {
                throw new Error(res.error || "Failed to create order");
            }

            const { order } = res;

            // 2. Open Razorpay
            const options = {
                key: order.keyId,
                amount: order.amount,
                currency: order.currency,
                name: "Automesh",
                description: `Purchase ${pack.credits} Credits`,
                order_id: order.orderId,
                handler: function (response: any) {
                    // Success!
                    // The Webhook will handle the actual credit addition.
                    // We can show a success message here.
                    console.log("Payment Success:", response);
                    setIsOpen(false);
                    alert(`Payment Successful! Payment ID: ${response.razorpay_payment_id}. Credits will be added shortly.`);
                },
                theme: {
                    color: "#000000"
                }
            };

            const rzp1 = new window.Razorpay(options);
            rzp1.on('payment.failed', function (response: any) {
                alert("Payment Failed: " + response.error.description);
            });
            rzp1.open();

        } catch (error: any) {
            console.error("Purchase Flow Error:", error);
            alert("Error initiating purchase: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button className="gap-2">
                    <CreditCard className="h-4 w-4" />
                    Buy Credits
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Top Up Wallet</DialogTitle>
                    <DialogDescription>
                        Purchase credits to run your automations.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    {CREDIT_PACKS.map((pack) => (
                        <div key={pack.credits} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors" onClick={() => handlePurchase(pack)}>
                            <div>
                                <div className="font-semibold">{pack.label}</div>
                                <div className="text-sm text-muted-foreground">{pack.credits} Credits</div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="font-bold">₹{pack.price}</div>
                                <Button size="sm" variant="outline" disabled={loading}>
                                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Buy"}
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    );
}
