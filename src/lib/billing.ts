import { prisma } from "./prisma";
import { paymentProvider } from "./payments";
import { CreditService } from "./credits";

export class BillingService {

    /**
     * Initializes a credit purchase transaction.
     * 1. Creates internal Payment Record (PENDING)
     * 2. Calls Provider to create Order
     * 3. Returns order details for Frontend
     */
    static async initiateCreditPurchase(workspaceId: string, creditAmount: number, priceInPaise: number) {
        // 1. Ensure Customer Exists (Lazy Creation)
        let customer = await prisma.customer.findUnique({ where: { workspaceId } });

        if (!customer) {
            const workspace = await prisma.workspace.findUniqueOrThrow({ where: { id: workspaceId }, include: { members: { include: { user: true } } } }); // Need owner details ideally
            // Heuristic to pick a name/email for the customer record
            // For MVP, using placeholder or first owner
            const owner = workspace.members[0]?.user;

            const providerCustomerId = await paymentProvider.createCustomer({
                workspaceId,
                name: owner?.name || workspace.name,
                email: owner?.email || `workspace-${workspace.id}@automesh.internal`
            });

            customer = await prisma.customer.create({
                data: {
                    workspaceId,
                    provider: 'razorpay',
                    providerCustomerId,
                    name: owner?.name || workspace.name,
                    email: owner?.email
                }
            });
        }

        // 2. Create Provider Order
        const order = await paymentProvider.createOrder({
            amount: priceInPaise,
            currency: 'INR',
            description: `Purchase ${creditAmount} Credits`,
            metadata: {
                workspaceId: workspaceId,
                type: 'CREDIT_PURCHASE',
                credits: creditAmount.toString()
            }
        });

        // 3. Log Internal Payment Intent (Optional but good practice to track drop-offs)
        // We might not save a "Payment" row yet until we get the webhook, 
        // OR we save it as PENDING with the orderId.
        // Let's safe as PENDING to map the Order ID back to us.

        await prisma.payment.create({
            data: {
                customerId: customer.id,
                amount: priceInPaise,
                currency: order.currency,
                status: 'PENDING',
                providerPaymentId: order.orderId, // We use Order ID temporarily or a separate field if we distinguished Order vs Payment ID
                // Note: Razorpay has Orders AND Payments. 
                // In our schema 'providerPaymentId' is unique. 
                // If we store Order ID here, we must ensure we don't conflict when the actual Payment ID comes in.
                // BETTER STRATEGY: Don't create Payment row yet. Wait for Webhook. 
                // OR create an 'Invoice' or 'Order' table. 
                // For MVP, we trust the metadata in the Order to reconstruct state in the Webhook.
            }
        });

        return order;
    }

    /**
     * Process a verified Webhook Event
     */
    static async handleWebhook(event: any) {
        // This logic handles the business effect of a successful payment
        if (event.type === 'payment.captured') {
            const entity = event.payload.payload.payment.entity;
            const notes = entity.notes; // Metadata we sent

            if (notes?.type === 'CREDIT_PURCHASE') {
                const workspaceId = notes.workspaceId;
                const credits = parseInt(notes.credits, 10);
                const amount = entity.amount;

                // 1. Record Payment in DB (The Source of Truth)
                // We need to look up the customer by workspaceId or Provider ID? 
                // The note has workspaceId.
                const customer = await prisma.customer.findUnique({ where: { workspaceId } });
                if (!customer) throw new Error("Customer missing for webhook");

                // Check idempotency (does payment already exist?)
                const existing = await prisma.payment.findUnique({ where: { providerPaymentId: entity.id } });
                if (existing) {
                    console.log("Idempotent skip:", entity.id);
                    return;
                }

                // 2. Create Payment Record
                await prisma.payment.create({
                    data: {
                        customerId: customer.id,
                        providerPaymentId: entity.id,
                        amount: amount,
                        currency: entity.currency,
                        status: 'SUCCEEDED',
                        method: entity.method
                    }
                });

                // 3. Issue Credits
                await CreditService.addCredits(workspaceId, credits, 'PURCHASE', `Purchase: ${entity.id}`);
            }
        }
    }
}
