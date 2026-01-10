import { RazorpayProvider } from "./providers/razorpay.provider";
import { PaymentProvider } from "./providers/payment-provider";

// Factory pattern for switching providers easily
function getPaymentProvider(): PaymentProvider {
    // In future, we can switch based on ENV
    // const provider = process.env.PAYMENT_PROVIDER === 'stripe' ? new StripeProvider() : ...
    return new RazorpayProvider();
}

export const paymentProvider = getPaymentProvider();

// Re-export types for consumers
export * from "./providers/payment-provider";
