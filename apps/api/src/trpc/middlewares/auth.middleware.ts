import { initTRPC, TRPCError } from '@trpc/server';
import type { Context } from '../context';

const t = initTRPC.context<Context>().create();

export const router = t.router;
export const middleware = t.middleware;

export const publicProcedure = t.procedure;

const isAuthenticated = middleware(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: '로그인이 필요합니다.',
    });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

const isUserAuthenticated = middleware(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: '로그인이 필요합니다.',
    });
  }
  if (ctx.user.type !== 'user') {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: '청년 사용자만 접근할 수 있습니다.',
    });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user as { id: string; type: 'user' },
    },
  });
});

const isAdminAuthenticated = middleware(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: '로그인이 필요합니다.',
    });
  }
  if (ctx.user.type !== 'admin') {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: '관리자만 접근할 수 있습니다.',
    });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user as { id: string; type: 'admin' },
    },
  });
});

export const protectedProcedure = t.procedure.use(isUserAuthenticated);
export const adminProcedure = t.procedure.use(isAdminAuthenticated);
export const authenticatedProcedure = t.procedure.use(isAuthenticated);
