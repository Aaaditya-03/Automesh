// import { betterAuth } from "better-auth";
// import { prismaAdapter } from "better-auth/adapters/prisma";
// import { prisma } from "./prisma";

export const auth = {
    api: new Proxy({}, { get: () => () => ({}) }),
    handler: async () => new Response("Auth Stub"),
} as any;
