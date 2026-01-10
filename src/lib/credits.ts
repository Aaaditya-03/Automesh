import { prisma } from './prisma';
import { redis } from './redis';
import { Prisma } from '@prisma/client';

export class CreditService {
    private static readonly REDIS_PREFIX = 'wallet:';

    /**
     * Get current credit balance for a workspace.
     * Caches in Redis for high-speed access.
     */
    static async getBalance(workspaceId: string): Promise<number> {
        const cacheKey = `${this.REDIS_PREFIX}${workspaceId}`;
        const cached = await redis.get(cacheKey);

        if (cached !== null) {
            return parseInt(cached, 10);
        }

        // Cache miss or first load: fetch from DB
        const wallet = await prisma.creditWallet.findUnique({
            where: { workspaceId },
        });

        if (!wallet) {
            // Create wallet if it doesn't exist (e.g., new workspace)
            const newWallet = await prisma.creditWallet.create({
                data: { workspaceId, balance: 0 },
            });
            await redis.set(cacheKey, 0); // Initialize cache
            return 0;
        }

        // Populate cache
        await redis.set(cacheKey, wallet.balance);
        return wallet.balance;
    }

    /**
     * Deduct credits atomically.
     * Returns NEW balance if successful, throws Error if insufficient funds.
     * Uses Redis Lua script for atomicity.
     */
    static async deductCredits(
        workspaceId: string,
        amount: number,
        reason: string,
        metadata?: Record<string, any>
    ): Promise<number> {
        if (amount <= 0) throw new Error("Deduction amount must be positive");

        const cacheKey = `${this.REDIS_PREFIX}${workspaceId}`;

        // LUA Script: Check balance, if sufficient decrement, else return error
        // KEYS[1] = key, ARGV[1] = amount
        const luaScript = `
      local current = tonumber(redis.call("get", KEYS[1]) or "0")
      if current < tonumber(ARGV[1]) then
        return -1
      end
      return redis.call("decrby", KEYS[1], ARGV[1])
    `;

        // Ensure cache is warm before running script
        // (If key doesn't exist, we might be deducting from 0 or it might be missing)
        // To be safe, we run getBalance once to ensure hydration.
        // Optimization: We could bake hydration into the Lua script, but simpler to warm up.
        await this.getBalance(workspaceId);

        const result = await redis.eval(luaScript, 1, cacheKey, amount);

        if (result === -1) {
            throw new Error("Insufficient credits");
        }

        const newBalance = result as number;

        // Async Persistence: Don't block the request on DB write
        // In a real production system, this might go to a queue (BullMQ/Kafka).
        // Here we fire-and-forget the promise, or await it if we want strict consistency guarantees for the audit log.
        // The requirement says "Persistent ledger", so we should ensure it writes.
        await prisma.$transaction(async (tx) => {
            // 1. Update DB Balance (Source of Truth)
            await tx.creditWallet.update({
                where: { workspaceId },
                data: { balance: { decrement: amount } },
            });

            // 2. Log Transaction
            await tx.creditTransaction.create({
                data: {
                    walletId: (await tx.creditWallet.findUniqueOrThrow({ where: { workspaceId }, select: { id: true } })).id,
                    amount: -amount, // Negative for deduction
                    type: 'USAGE',
                    description: reason,
                    metadata: (metadata || {}) as Prisma.InputJsonValue,
                },
            });
        }).catch(err => {
            // CRITICAL: If DB write fails, our Redis cache is now out of sync with DB.
            // We must decide: Refund Redis? Or Retry DB?
            // Simplest recovery: Invalidate Redis cache so next read pulls from DB (which is still old, so we act like it never happened?)
            // BUT we already told the user implementation succeeded (if we returned early).
            // So we MUST await the DB write for consistency in this implementation.
            console.error("Failed to persist credit deduction", err);
            // Rollback Redis? 
            redis.incrby(cacheKey, amount);
            throw new Error("Transaction failed to persist");
        });

        return newBalance;
    }

    /**
     * Add credits (Purchase or Bonus).
     */
    static async addCredits(
        workspaceId: string,
        amount: number,
        type: 'PURCHASE' | 'BONUS' | 'REFUND',
        description: string,
        purchaseId?: string
    ): Promise<number> {
        if (amount <= 0) throw new Error("Amount must be positive");

        const cacheKey = `${this.REDIS_PREFIX}${workspaceId}`;

        // 1. DB write first (Source of Truth for Money!)
        const result = await prisma.$transaction(async (tx) => {
            const wallet = await tx.creditWallet.upsert({
                where: { workspaceId },
                create: { workspaceId, balance: amount },
                update: { balance: { increment: amount } },
            });

            await tx.creditTransaction.create({
                data: {
                    walletId: wallet.id,
                    amount: amount,
                    type: type,
                    description,
                    purchaseId,
                },
            });

            return wallet.balance;
        });

        // 2. Update Redis
        await redis.set(cacheKey, result);

        return result;
    }
}
