/**
 * STRICT ABSTRACTION LAYER
 * 
 * This interface decouples our business logic from specific payment providers (Razorpay, Stripe).
 * All inputs and outputs must be normalized types, not provider-specific SDK types.
 */

export interface CreateCustomerInput {
    email: string;
    name: string;
    workspaceId: string;
}

export interface CreateSubscriptionInput {
    customerId: string; // Internal Customer ID
    providerCustomerId: string; // External Provider ID
    planId: string; // Internal Plan ID (e.g. "pro-monthly")
}

export interface OneTimeChargeInput {
    amount: number; // In smallest currency unit (e.g., paise, cents)
    currency: string;
    description: string;
    metadata?: Record<string, string>;
}

export interface WebhookEvent {
    type: 'payment.captured' | 'subscription.active' | 'subscription.cancelled' | 'invoice.paid' | 'unknown';
    payload: any;
    entityId: string; // The ID of the primary entity (e.g. paymentId, subscriptionId)
}

export interface PaymentProvider {
    /**
     * Creates a customer in the external payment system.
     * Returns the External Customer ID.
     */
    createCustomer(input: CreateCustomerInput): Promise<string>;

    /**
     * Creates a one-time order identifier for the frontend checkout flow.
     * Razorpay: Creates an 'order'.
     * Stripe: Creates a 'PaymentIntent' or 'Checkout Session'.
     */
    createOrder(input: OneTimeChargeInput): Promise<{
        orderId: string;
        currency: string;
        amount: number;
        keyId?: string; // Optional public key for frontend 
    }>;

    /**
     * Verifies the authenticity of a webhook payload.
     * Throws error if signature is invalid.
     */
    verifyWebhook(body: string, signature: string, secret: string): WebhookEvent;
}
