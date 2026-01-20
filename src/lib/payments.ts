import Razorpay from "razorpay";
import crypto from "crypto";

export interface CreateCustomerParams {
    workspaceId: string;
    name: string;
    email: string;
}

export interface CreateOrderParams {
    amount: number; // in paise
    currency: string;
    description: string;
    metadata: Record<string, string>;
}

export interface PaymentProvider {
    createCustomer(params: CreateCustomerParams): Promise<string>;
    createOrder(params: CreateOrderParams): Promise<{ orderId: string; currency: string; amount: number; keyId: string }>;
    verifyWebhook(body: string, signature: string, secret: string): any;
}

// Environment variables
const key_id = process.env.RAZORPAY_KEY_ID || "rzp_test_missing";
const key_secret = process.env.RAZORPAY_KEY_SECRET || "missing";

class RazorpayProvider implements PaymentProvider {
    private instance: Razorpay;

    constructor() {
        // Initialize if keys are present, else it might throw on use or work in mock mode if designed so.
        // For build safety, we init with dummy if missing, but runtime will fail if used without keys.
        this.instance = new Razorpay({
            key_id,
            key_secret,
        });
    }

    async createCustomer(params: CreateCustomerParams): Promise<string> {
        try {
            const customer = await this.instance.customers.create({
                name: params.name,
                email: params.email,
                notes: {
                    workspaceId: params.workspaceId
                }
            });
            return customer.id;
        } catch (error) {
            console.error("Razorpay Create Customer Failed:", error);
            // Fallback for dev without keys or if duplicate?
            // Razorpay doesn't strictly require customers for orders, but we want it.
            // Throwing allows caller to handle.
            throw error;
        }
    }

    async createOrder(params: CreateOrderParams): Promise<{ orderId: string; currency: string; amount: number; keyId: string }> {
        try {
            const order = await this.instance.orders.create({
                amount: params.amount,
                currency: params.currency,
                notes: params.metadata,
                receipt: `rcpt_${Date.now()}`
            });
            return {
                orderId: order.id,
                currency: order.currency,
                amount: parseInt(order.amount as any),
                keyId: key_id
            };
        } catch (error) {
            console.error("Razorpay Create Order Failed:", error);
            throw error;
        }
    }

    verifyWebhook(body: string, signature: string, secret: string): any {
        const expectedSignature = crypto
            .createHmac("sha256", secret)
            .update(body)
            .digest("hex");

        if (expectedSignature !== signature) {
            throw new Error("Invalid Webhook Signature");
        }

        return JSON.parse(body);
    }
}

export const paymentProvider = new RazorpayProvider();
