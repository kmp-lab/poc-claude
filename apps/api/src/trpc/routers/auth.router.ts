import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import {
  AuthProvider,
  AccountStatus,
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
} from '@beeoutbounder/shared';
import { router, publicProcedure, protectedProcedure } from '../middlewares/auth.middleware';

const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,16}$/;

const signupSchema = z.object({
  email: z.string().email('올바른 이메일 형식이 아닙니다.'),
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `비밀번호는 최소 ${PASSWORD_MIN_LENGTH}자 이상이어야 합니다.`)
    .max(PASSWORD_MAX_LENGTH, `비밀번호는 최대 ${PASSWORD_MAX_LENGTH}자까지 가능합니다.`)
    .regex(passwordRegex, '비밀번호는 영문, 숫자, 특수기호를 포함해야 합니다.'),
  name: z.string().min(1, '이름을 입력해주세요.'),
  phone: z.string().min(1, '휴대폰번호를 입력해주세요.'),
  birthDate: z.string().min(1, '생년월일을 입력해주세요.'),
  gender: z.enum(['MALE', 'FEMALE']),
  residence: z.string().optional(),
  interestedRegions: z.array(z.string()).optional(),
  desiredJob: z.string().optional(),
  skills: z.string().optional(),
  marketingConsent: z.boolean().default(false),
});

const loginSchema = z.object({
  email: z.string().email('올바른 이메일 형식이 아닙니다.'),
  password: z.string().min(1, '비밀번호를 입력해주세요.'),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

const requestPasswordResetSchema = z.object({
  email: z.string().email('올바른 이메일 형식이 아닙니다.'),
});

const confirmPasswordResetSchema = z.object({
  token: z.string().min(1),
  newPassword: z
    .string()
    .min(PASSWORD_MIN_LENGTH)
    .max(PASSWORD_MAX_LENGTH)
    .regex(passwordRegex, '비밀번호는 영문, 숫자, 특수기호를 포함해야 합니다.'),
});

export const authRouter = router({
  signup: publicProcedure.input(signupSchema).mutation(async ({ ctx, input }) => {
    const existing = await ctx.userService.findByEmail(input.email);
    if (existing) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: '이미 사용 중인 이메일입니다.',
      });
    }

    const passwordHash = await ctx.authService.hashPassword(input.password);

    const user = await ctx.userService.create({
      email: input.email,
      passwordHash,
      name: input.name,
      phone: input.phone,
      birthDate: new Date(input.birthDate),
      gender: input.gender,
      residence: input.residence || null,
      interestedRegions: input.interestedRegions || null,
      desiredJob: input.desiredJob || null,
      skills: input.skills || null,
      marketingConsent: input.marketingConsent,
      authProvider: AuthProvider.EMAIL,
      accountStatus: AccountStatus.ACTIVE,
    });

    const tokens = ctx.authService.generateTokens({ id: user.id, type: 'user' });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      ...tokens,
    };
  }),

  login: publicProcedure.input(loginSchema).mutation(async ({ ctx, input }) => {
    const user = await ctx.userService.findByEmail(input.email);
    if (!user || !user.passwordHash) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: '이메일 또는 비밀번호가 올바르지 않습니다.',
      });
    }

    const isValid = await ctx.authService.verifyPassword(input.password, user.passwordHash);
    if (!isValid) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: '이메일 또는 비밀번호가 올바르지 않습니다.',
      });
    }

    if (user.accountStatus !== AccountStatus.ACTIVE) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: '비활성화된 계정입니다.',
      });
    }

    await ctx.userService.updateLastLogin(user.id);
    const tokens = ctx.authService.generateTokens({ id: user.id, type: 'user' });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      ...tokens,
    };
  }),

  me: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.userService.findById(ctx.user.id);
    if (!user) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: '사용자를 찾을 수 없습니다.',
      });
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      birthDate: user.birthDate,
      gender: user.gender,
      residence: user.residence,
      profileImage: user.profileImage,
      activityStatus: user.activityStatus,
      interestedRegions: user.interestedRegions,
      desiredJob: user.desiredJob,
      skills: user.skills,
      authProvider: user.authProvider,
      accountStatus: user.accountStatus,
      marketingConsent: user.marketingConsent,
      createdAt: user.createdAt,
    };
  }),

  logout: protectedProcedure.mutation(async () => {
    // Client-side token clearing - server just acknowledges
    return { message: '로그아웃되었습니다.' };
  }),

  refresh: publicProcedure.input(refreshSchema).mutation(async ({ ctx, input }) => {
    try {
      const payload = ctx.authService.verifyRefreshToken(input.refreshToken);
      if (payload.type !== 'user') {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: '유효하지 않은 토큰입니다.',
        });
      }

      const user = await ctx.userService.findById(payload.id);
      if (!user) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: '사용자를 찾을 수 없습니다.',
        });
      }

      const tokens = ctx.authService.generateTokens({ id: user.id, type: 'user' });
      return tokens;
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: '유효하지 않은 리프레시 토큰입니다.',
      });
    }
  }),

  requestPasswordReset: publicProcedure
    .input(requestPasswordResetSchema)
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.userService.findByEmail(input.email);
      // Always return success to prevent email enumeration
      if (!user) {
        return { message: '비밀번호 재설정 링크가 이메일로 발송되었습니다.' };
      }

      const resetToken = ctx.authService.generatePasswordResetToken(user.id);

      // Development: log to console
      console.log('=== Password Reset Token ===');
      console.log(`User: ${user.email}`);
      console.log(`Token: ${resetToken}`);
      console.log(`Reset URL: http://localhost:3000/password-reset/confirm?token=${resetToken}`);
      console.log('============================');

      return { message: '비밀번호 재설정 링크가 이메일로 발송되었습니다.' };
    }),

  confirmPasswordReset: publicProcedure
    .input(confirmPasswordResetSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        const payload = ctx.authService.verifyPasswordResetToken(input.token);
        if (payload.purpose !== 'password-reset') {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: '유효하지 않은 토큰입니다.',
          });
        }

        const user = await ctx.userService.findById(payload.id);
        if (!user) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: '사용자를 찾을 수 없습니다.',
          });
        }

        const passwordHash = await ctx.authService.hashPassword(input.newPassword);
        await ctx.userService.update(user.id, { passwordHash });

        return { message: '비밀번호가 성공적으로 변경되었습니다.' };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: '만료되었거나 유효하지 않은 토큰입니다.',
        });
      }
    }),
});
