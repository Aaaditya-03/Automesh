import { prisma } from './prisma';
import { WorkspaceRole, Workspace, WorkspaceMember } from '@prisma/client';
import { CreditService } from './credits'; // Workspaces need wallets!

export class WorkspaceService {

    /**
     * Create a new workspace and assign the creator as OWNER.
     * Also initializes the CreditWallet for the workspace.
     */
    static async createWorkspace(userId: string, name: string, slug: string): Promise<Workspace> {
        return await prisma.$transaction(async (tx) => {
            // 1. Create Workspace
            const workspace = await tx.workspace.create({
                data: {
                    name,
                    slug,
                    members: {
                        create: {
                            userId,
                            role: WorkspaceRole.OWNER,
                        },
                    },
                },
            });

            // 2. Initialize Empty Credit Wallet
            await tx.creditWallet.create({
                data: {
                    workspaceId: workspace.id,
                    balance: 0, // Start with 0 or free tier amount
                },
            });

            return workspace;
        });
    }

    /**
     * Add a member to a workspace.
     * (In real app, this would be "Invite" -> "Accept", but for MVP we add directly or strictly via email)
     */
    static async addMember(requesterUserId: string, workspaceId: string, targetEmail: string, role: WorkspaceRole) {
        // 1. Check permissions
        await this.ensurePermission(requesterUserId, workspaceId, ['OWNER', 'ADMIN']);

        const targetUser = await prisma.user.findUnique({ where: { email: targetEmail } });
        if (!targetUser) {
            throw new Error("User not found (Invite flow not implemented yet)");
        }

        await prisma.workspaceMember.create({
            data: {
                workspaceId,
                userId: targetUser.id,
                role,
            },
        });
    }

    /**
     * Check if a user has sufficient role in a workspace.
     */
    static async hasPermission(userId: string, workspaceId: string, allowedRoles: WorkspaceRole[]): Promise<boolean> {
        const member = await prisma.workspaceMember.findUnique({
            where: {
                userId_workspaceId: {
                    userId,
                    workspaceId,
                },
            },
        });

        if (!member) return false;
        return allowedRoles.includes(member.role);
    }

    /**
     * Throws error if permission denied.
     */
    static async ensurePermission(userId: string, workspaceId: string, allowedRoles: WorkspaceRole[]) {
        const authorized = await this.hasPermission(userId, workspaceId, allowedRoles);
        if (!authorized) {
            throw new Error("Unauthorized: Insufficient permissions in this workspace");
        }
    }

    /**
     * List workspaces for a user
     */
    static async getUserWorkspaces(userId: string) {
        return await prisma.workspace.findMany({
            where: {
                members: {
                    some: { userId },
                },
            },
            include: {
                wallet: true, // often need balance on dashboard
            },
        });
    }
}
