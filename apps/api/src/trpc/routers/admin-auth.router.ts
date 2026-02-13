import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { AdminStatus, PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH } from '@beeoutbounder/shared';
import { router, publicProcedure, adminProcedure } from '../middlewares/auth.middleware';

const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,16}$/;

const signupSchema = z.object({
  email: z.string().email('올바른 이메일 형식이 아닙니다.'),
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `비밀번호는 최소 ${PASSWORD_MIN_LENGTH}자 이상이어야 합니다.`)
    .max(PASSWORD_MAX_LENGTH, `비밀번호는 최대 ${PASSWORD_MAX_LENGTH}자까지 가능합니다.`)
    .regex(passwordRegex, '비밀번호는 영문, 숫자, 특수기호를 포함해야 합니다.'),
  name: z.string().min(1, '이름을 입력해주세요.'),
  phone: z.string().min(1, '전화번호를 입력해주세요.'),
  organization: z.string().default('비커넥트랩'),
});

const loginSchema = z.object({
  email: z.string().email('올바른 이메일 형식이 아닙니다.'),
  password: z.string().min(1, '비밀번호를 입력해주세요.'),
});

const approveSchema = z.object({
  id: z.string().uuid(),
});

const deleteSchema = z.object({
  id: z.string().uuid(),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

export const adminAuthRouter = router({
  signup: publicProcedure.input(signupSchema).mutation(async ({ ctx, input }) => {
    const existing = await ctx.adminService.findByEmail(input.email);
    if (existing) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: '이미 사용 중인 이메일입니다.',
      });
    }

    const passwordHash = await ctx.authService.hashPassword(input.password);

    const admin = await ctx.adminService.create({
      email: input.email,
      passwordHash,
      name: input.name,
      phone: input.phone,
      organization: input.organization,
      status: AdminStatus.PENDING,
    });

    return {
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        status: admin.status,
      },
      message: '가입 신청이 완료되었습니다. 관리자 승인 후 로그인할 수 있습니다.',
    };
  }),

  login: publicProcedure.input(loginSchema).mutation(async ({ ctx, input }) => {
    const admin = await ctx.adminService.findByEmail(input.email);
    if (!admin) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: '가입되지 않은 이메일 주소입니다.',
      });
    }

    if (admin.status !== AdminStatus.APPROVED) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: '가입되지 않은 이메일 주소입니다.',
      });
    }

    const isValid = await ctx.authService.verifyPassword(input.password, admin.passwordHash);
    if (!isValid) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: '이메일 또는 비밀번호가 올바르지 않습니다.',
      });
    }

    const tokens = ctx.authService.generateTokens({ id: admin.id, type: 'admin' });

    return {
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        organization: admin.organization,
      },
      ...tokens,
    };
  }),

  me: adminProcedure.query(async ({ ctx }) => {
    const admin = await ctx.adminService.findById(ctx.user.id);
    if (!admin) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: '관리자를 찾을 수 없습니다.',
      });
    }

    return {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      phone: admin.phone,
      organization: admin.organization,
      status: admin.status,
      createdAt: admin.createdAt,
    };
  }),

  refresh: publicProcedure.input(refreshSchema).mutation(async ({ ctx, input }) => {
    try {
      const payload = ctx.authService.verifyRefreshToken(input.refreshToken);
      if (payload.type !== 'admin') {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: '유효하지 않은 토큰입니다.',
        });
      }

      const admin = await ctx.adminService.findById(payload.id);
      if (!admin) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: '관리자를 찾을 수 없습니다.',
        });
      }

      const tokens = ctx.authService.generateTokens({ id: admin.id, type: 'admin' });
      return tokens;
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: '유효하지 않은 리프레시 토큰입니다.',
      });
    }
  }),

  listAccounts: adminProcedure.query(async ({ ctx }) => {
    const admins = await ctx.adminService.findAll();
    return admins.map((admin) => ({
      id: admin.id,
      email: admin.email,
      name: admin.name,
      phone: admin.phone,
      organization: admin.organization,
      status: admin.status,
      approvedBy: admin.approvedBy,
      approvedAt: admin.approvedAt,
      createdAt: admin.createdAt,
    }));
  }),

  approveAccount: adminProcedure.input(approveSchema).mutation(async ({ ctx, input }) => {
    const target = await ctx.adminService.findById(input.id);
    if (!target) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: '관리자를 찾을 수 없습니다.',
      });
    }

    if (target.status === AdminStatus.APPROVED) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: '이미 승인된 계정입니다.',
      });
    }

    const updated = await ctx.adminService.approve(input.id, ctx.user.id);
    if (!updated) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: '승인 처리 중 오류가 발생했습니다.',
      });
    }

    return {
      id: updated.id,
      email: updated.email,
      name: updated.name,
      status: updated.status,
      approvedBy: updated.approvedBy,
      approvedAt: updated.approvedAt,
    };
  }),

  deleteAccount: adminProcedure.input(deleteSchema).mutation(async ({ ctx, input }) => {
    if (input.id === ctx.user.id) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: '자기 자신은 삭제할 수 없습니다.',
      });
    }

    const target = await ctx.adminService.findById(input.id);
    if (!target) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: '관리자를 찾을 수 없습니다.',
      });
    }

    const totalCount = await ctx.adminService.count();
    if (totalCount <= 1) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: '최소 1명의 관리자가 유지되어야 합니다.',
      });
    }

    await ctx.adminService.delete(input.id);

    return { message: '관리자 계정이 삭제되었습니다.' };
  }),
});
