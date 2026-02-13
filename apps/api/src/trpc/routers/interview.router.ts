import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { router, publicProcedure, adminProcedure } from '../middlewares/auth.middleware';

const createInterviewSchema = z.object({
  title: z.string().min(1, '제목을 입력해주세요.'),
  description: z.string().min(1, '내용을 입력해주세요.'),
  thumbnailUrl: z.string().optional(),
  linkUrl: z.string().url('올바른 URL 형식이 아닙니다.'),
});

const updateInterviewSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1, '제목을 입력해주세요.').optional(),
  description: z.string().min(1, '내용을 입력해주세요.').optional(),
  thumbnailUrl: z.string().optional(),
  linkUrl: z.string().url('올바른 URL 형식이 아닙니다.').optional(),
});

const listSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
});

const idSchema = z.object({
  id: z.string().uuid(),
});

export const interviewRouter = router({
  // Admin: Create interview
  create: adminProcedure.input(createInterviewSchema).mutation(async ({ ctx, input }) => {
    const interview = await ctx.interviewService.create({
      title: input.title,
      description: input.description,
      thumbnailUrl: input.thumbnailUrl || null,
      linkUrl: input.linkUrl,
      createdById: ctx.user.id,
    });

    return {
      id: interview.id,
      title: interview.title,
      description: interview.description,
      thumbnailUrl: interview.thumbnailUrl,
      linkUrl: interview.linkUrl,
      createdAt: interview.createdAt,
    };
  }),

  // Admin: List interviews (with pagination)
  adminList: adminProcedure.input(listSchema).query(async ({ ctx, input }) => {
    const { items, total } = await ctx.interviewService.findAll({
      page: input.page,
      limit: input.limit,
    });

    return {
      items: items.map((interview) => ({
        id: interview.id,
        title: interview.title,
        description: interview.description,
        thumbnailUrl: interview.thumbnailUrl,
        linkUrl: interview.linkUrl,
        createdBy: interview.createdBy
          ? { id: interview.createdBy.id, name: interview.createdBy.name }
          : null,
        createdAt: interview.createdAt,
        updatedAt: interview.updatedAt,
      })),
      total,
      page: input.page,
      limit: input.limit,
      totalPages: Math.ceil(total / input.limit),
    };
  }),

  // Admin: Find interview by ID
  findById: adminProcedure.input(idSchema).query(async ({ ctx, input }) => {
    const interview = await ctx.interviewService.findById(input.id);
    if (!interview) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: '인터뷰를 찾을 수 없습니다.',
      });
    }

    return {
      id: interview.id,
      title: interview.title,
      description: interview.description,
      thumbnailUrl: interview.thumbnailUrl,
      linkUrl: interview.linkUrl,
      createdBy: interview.createdBy
        ? { id: interview.createdBy.id, name: interview.createdBy.name }
        : null,
      createdAt: interview.createdAt,
      updatedAt: interview.updatedAt,
    };
  }),

  // Admin: Update interview
  update: adminProcedure.input(updateInterviewSchema).mutation(async ({ ctx, input }) => {
    const existing = await ctx.interviewService.findById(input.id);
    if (!existing) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: '인터뷰를 찾을 수 없습니다.',
      });
    }

    const { id, ...updateData } = input;
    const updated = await ctx.interviewService.update(id, updateData);
    if (!updated) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: '수정 중 오류가 발생했습니다.',
      });
    }

    return {
      id: updated.id,
      title: updated.title,
      description: updated.description,
      thumbnailUrl: updated.thumbnailUrl,
      linkUrl: updated.linkUrl,
      updatedAt: updated.updatedAt,
    };
  }),

  // Admin: Delete interview
  delete: adminProcedure.input(idSchema).mutation(async ({ ctx, input }) => {
    const existing = await ctx.interviewService.findById(input.id);
    if (!existing) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: '인터뷰를 찾을 수 없습니다.',
      });
    }

    await ctx.interviewService.delete(input.id);
    return { message: '삭제가 완료되었습니다.' };
  }),

  // Public: List interviews (for youth users)
  list: publicProcedure.input(listSchema).query(async ({ ctx, input }) => {
    const { items, total } = await ctx.interviewService.findAll({
      page: input.page,
      limit: input.limit,
    });

    return {
      items: items.map((interview) => ({
        id: interview.id,
        title: interview.title,
        description: interview.description,
        thumbnailUrl: interview.thumbnailUrl,
        linkUrl: interview.linkUrl,
        createdAt: interview.createdAt,
      })),
      total,
      page: input.page,
      limit: input.limit,
      totalPages: Math.ceil(total / input.limit),
    };
  }),
});
