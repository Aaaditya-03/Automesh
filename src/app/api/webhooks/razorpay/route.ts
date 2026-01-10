import { NextRequest, NextResponse } from "next/server";
import { Headers } from "next/dist/compiled/@edge-runtime/primitives"; // Type
import { paymentProvider } from "@/lib/payments";
import { BillingService } from "@/lib/billing";

export async function POST(req: NextRequest) {
    const signature = req.headers.get("x-razorpay-signature");
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!signature || !secret) {
        console.error("Missing signature or secret");
        return NextResponse.json({ error: "Configuration Error" }, { status: 500 }); // Or 401
    }

    try {
        const body = await req.text(); // Get raw body for verification

        // 1. Verify Signature (Provider Abstraction)
        // verifyWebhook throws if invalid
        const event = paymentProvider.verifyWebhook(body, signature, secret);

        // 2. Delegate Business Logic to Service
        await BillingService.handleWebhook(event);

        return NextResponse.json({ status: "ok" });
    } catch (error: any) {
        console.error("Webhook Error:", error.message);
        return NextResponse.json({ error: "Invalid Request" }, { status: 400 });
    }
}
