import { initTRPC } from '@trpc/server';

export interface Context {
  user?: { id: string; type: 'user' };
  admin?: { id: string; type: 'admin' };
}

const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;
export const middleware = t.middleware;
export const mergeRouters = t.mergeRouters;
