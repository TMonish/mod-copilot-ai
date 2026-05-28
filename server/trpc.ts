import { initTRPC } from '@trpc/server';
import { z } from 'zod';
import { askCopilot } from './core/copilot';
import type { Context } from './context';

const t = initTRPC.context<Context>().create();

export const appRouter = t.router({
  ask: t.procedure
    .input(
      z.object({
        query: z.string(),
        postTitle: z.string().optional(),
        postBody: z.string().optional(),
        postAuthor: z.string().optional(),
        rules: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const reply = await askCopilot({
        query: input.query,
        postTitle: input.postTitle ?? 'Unknown post',
        postBody: input.postBody ?? '',
        postAuthor: input.postAuthor ?? 'unknown',
        rules: input.rules ?? '',
      });
      return { reply };
    }),
});

export type AppRouter = typeof appRouter;