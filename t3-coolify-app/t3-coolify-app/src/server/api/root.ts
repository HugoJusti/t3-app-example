import { createTRPCRouter } from "~/server/api/trpc";
import { messageRouter } from "~/server/api/routers/message";

export const appRouter = createTRPCRouter({
  message: messageRouter,
});

// Export type definition of the API (used by the client, no server code shipped).
export type AppRouter = typeof appRouter;
