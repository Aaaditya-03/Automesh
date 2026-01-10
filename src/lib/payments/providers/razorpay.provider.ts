import Razorpay from "razorpay";
import crypto from "crypto";
import {
    PaymentProvider,
    CreateCustomerInput,
    OneTimeChargeInput,
    WebhookEvent
} from "./payment-provider";

export class RazorpayProvider implements PaymentProvider {
    private client: Razorpay;
    private keyId: string;

    constructor() {
        if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
            throw new Error("Missing RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET env vars");
        }
        this.keyId = process.env.RAZORPAY_KEY_ID;
        this.client = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        });
    }

    async createCustomer(input: CreateCustomerInput): Promise<string> {
        // Razorpay deals with customers implicitly or explicitly.
        // For simple implementations, we use the 'customers' API.
        try {
            const customer = await this.client.customers.create({
                name: input.name,
                email: input.email,
                notes: {
                    workspaceId: input.workspaceId
                }
            });
            return customer.id as string;
        } catch (err) {
            console.error("Razorpay Create Customer Failed:", err);
            throw new Error("Failed to create Razorpay customer");
        }
    }

    async createOrder(input: OneTimeChargeInput) {
        // Razorpay Orders API
        const options = {
            amount: input.amount, // already in smallest unit (paise)
            currency: input.currency,
            receipt: `rcpt_${Date.now().toString().slice(-8)}`,
            notes: input.metadata
        };

        try {
            const order = await this.client.orders.create(options);
            return {
                orderId: order.id as string,
                currency: order.currency,
                amount: Number(order.amount),
                keyId: this.keyId
            };
        } catch (err) {
            console.error("Razorpay Create Order Failed:", err);
            throw new Error("Failed to create Razorpay order");
        }
    }

    verifyWebhook(body: string, signature: string, secret: string): WebhookEvent {
        // HMAC SHA256 Verification
        const expectedSignature = crypto
            .createHmac("sha256", secret)
            .update(body)
            .digest("hex");

        if (expectedSignature !== signature) {
            throw new Error("Invalid Webhook Signature");
        }

        const payload = JSON.parse(body);
        const eventType = payload.event;
        const entity = payload.payload.payment?.entity || payload.payload.order?.entity;

        // Map Razorpay Events to Our Universal Events
        let type: WebhookEvent['type'] = 'unknown';

        switch (eventType) {
            case 'payment.captured':
                type = 'payment.captured';
                break;
            case 'subscription.activated': // If we use subscriptions later
                type = 'subscription.active';
                break;
            // Add more mappings
        }

        return {
            type,
            payload: payload,
            entityId: entity?.id || 'unknown'
        };
    }
}
