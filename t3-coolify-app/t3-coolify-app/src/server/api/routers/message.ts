import { z } from "zod";

import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";

export const messageRouter = createTRPCRouter({
  list: publicProcedure.query(({ ctx }) =>
    ctx.db.message.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ),

  create: publicProcedure
    .input(
      z.object({
        name: z.string().min(1, "Add a name").max(50),
        body: z.string().min(1, "Write something").max(280),
      }),
    )
    .mutation(({ ctx, input }) =>
      ctx.db.message.create({
        data: { name: input.name, body: input.body },
      }),
    ),
});
