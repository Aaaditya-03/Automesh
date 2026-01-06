import { auth } from "@/lib/auth"; // import from your auth library
import { toNextJsHandler } from "better-auth/next-js";

export const { POST, GET } = toNextJsHandler(auth);
