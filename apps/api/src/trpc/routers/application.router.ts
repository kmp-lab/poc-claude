import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import {
  ApplicationStatus,
  ApplicationDomain,
  ParticipationDomain,
  EVALUATION_MEMO_MAX_LENGTH,
} from '@beeoutbounder/shared';
import {
  router,
  publicProcedure,
  protectedProcedure,
  adminProcedure,
} from '../middlewares/auth.middleware';

const createSchema = z.object({
  announcementId: z.string().uuid(),
  attachment1Url: z.string().min(1, '지원서 파일을 첨부해주세요.'),
  attachment2Url: z.string().optional(),
  referralSource: z.string().optional(),
});

const listSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
  statuses: z.array(z.string()).optional(),
  announcementIds: z.array(z.string().uuid()).optional(),
});

const idSchema = z.object({
  id: z.string().uuid(),
});

const changeStatusSchema = z.object({
  id: z.string().uuid(),
  newStatus: z.enum([
    ApplicationStatus.SUBMITTED,
    ApplicationStatus.FIRST_PASS,
    ApplicationStatus.FINAL_PASS,
    ApplicationStatus.REJECTED,
  ]),
});

const evaluationSchema = z.object({
  applicationId: z.string().uuid(),
  score1: z.number().int().min(0),
  score2: z.number().int().min(0),
  score3: z.number().int().min(0),
  memo: z
    .string()
    .max(EVALUATION_MEMO_MAX_LENGTH, `메모는 ${EVALUATION_MEMO_MAX_LENGTH}자 이하여야 합니다.`)
    .optional(),
});

const deleteEvaluationSchema = z.object({
  id: z.string().uuid(),
  evaluationId: z.string().uuid(),
});

export const applicationRouter = router({
  // User: Create application
  create: protectedProcedure.input(createSchema).mutation(async ({ ctx, input }) => {
    const announcement = await ctx.announcementService.findById(input.announcementId);
    if (!announcement) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: '공고를 찾을 수 없습니다.',
      });
    }

    if (!ApplicationDomain.canApply(announcement as any)) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: '현재 지원할 수 없는 공고입니다.',
      });
    }

    const application = await ctx.applicationService.create({
      announcementId: input.announcementId,
      userId: ctx.user.id,
      status: ApplicationStatus.SUBMITTED,
      attachment1Url: input.attachment1Url,
      attachment2Url: input.attachment2Url || null,
      referralSource: input.referralSource || null,
    });

    return {
      id: application.id,
      announcementId: application.announcementId,
      status: application.status,
      createdAt: application.createdAt,
    };
  }),

  // User: My applications
  myList: protectedProcedure.query(async ({ ctx }) => {
    const applications = await ctx.applicationService.findByUserId(ctx.user.id);
    return applications.map((app) => ({
      id: app.id,
      announcementId: app.announcementId,
      announcementName: app.announcement?.name,
      programName: app.announcement?.program?.name,
      status: app.status,
      createdAt: app.createdAt,
    }));
  }),

  // Admin: List applications with filters
  list: adminProcedure.input(listSchema).query(async ({ ctx, input }) => {
    const { items, total } = await ctx.applicationService.findByFilter({
      statuses: input.statuses,
      announcementIds: input.announcementIds,
      page: input.page,
      limit: input.limit,
    });

    return {
      items: items.map((app) => ({
        id: app.id,
        announcementName: app.announcement?.name,
        programName: app.announcement?.program?.name,
        createdAt: app.createdAt,
        userName: app.user?.name,
        userGender: app.user?.gender,
        userBirthDate: app.user?.birthDate,
        userPhone: app.user?.phone,
        userEmail: app.user?.email,
        status: app.status,
        referralSource: app.referralSource,
      })),
      total,
      page: input.page,
      limit: input.limit,
      totalPages: Math.ceil(total / input.limit),
    };
  }),

  // Admin: Find application by ID
  findById: adminProcedure.input(idSchema).query(async ({ ctx, input }) => {
    const app = await ctx.applicationService.findById(input.id);
    if (!app) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: '지원서를 찾을 수 없습니다.',
      });
    }

    return {
      id: app.id,
      announcementId: app.announcementId,
      announcementName: app.announcement?.name,
      programName: app.announcement?.program?.name,
      userId: app.userId,
      user: app.user
        ? {
            id: app.user.id,
            name: app.user.name,
            email: app.user.email,
            phone: app.user.phone,
            gender: app.user.gender,
            birthDate: app.user.birthDate,
            residence: app.user.residence,
          }
        : null,
      status: app.status,
      attachment1Url: app.attachment1Url,
      attachment2Url: app.attachment2Url,
      referralSource: app.referralSource,
      createdAt: app.createdAt,
      updatedAt: app.updatedAt,
    };
  }),

  // Admin: Change application status
  changeStatus: adminProcedure.input(changeStatusSchema).mutation(async ({ ctx, input }) => {
    const app = await ctx.applicationService.findById(input.id);
    if (!app) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: '지원서를 찾을 수 없습니다.',
      });
    }

    try {
      ApplicationDomain.validateStatusTransition(app.status as ApplicationStatus, input.newStatus);
    } catch {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: `${app.status}에서 ${input.newStatus}(으)로 상태를 변경할 수 없습니다.`,
      });
    }

    const updated = await ctx.applicationService.updateStatus(input.id, input.newStatus);

    // If final pass, auto-create Participation
    if (input.newStatus === ApplicationStatus.FINAL_PASS && app.announcement?.program) {
      const participationData = ParticipationDomain.createFromApplication(
        app.userId,
        app.announcement.program.id,
        app.announcementId,
        app.announcement.program.activityStartDate,
      );
      await ctx.participationService.create(participationData);
    }

    return {
      id: updated?.id,
      status: updated?.status,
      updatedAt: updated?.updatedAt,
    };
  }),

  // Admin: Create evaluation
  evaluate: adminProcedure.input(evaluationSchema).mutation(async ({ ctx, input }) => {
    const app = await ctx.applicationService.findById(input.applicationId);
    if (!app) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: '지원서를 찾을 수 없습니다.',
      });
    }

    const totalScore = input.score1 + input.score2 + input.score3;

    const evaluation = await ctx.applicationEvaluationService.create({
      applicationId: input.applicationId,
      score1: input.score1,
      score2: input.score2,
      score3: input.score3,
      totalScore,
      memo: input.memo || null,
      evaluatedById: ctx.user.id,
    });

    return {
      id: evaluation.id,
      totalScore: evaluation.totalScore,
      createdAt: evaluation.createdAt,
    };
  }),

  // Admin: List evaluations for an application
  listEvaluations: adminProcedure.input(idSchema).query(async ({ ctx, input }) => {
    const evaluations = await ctx.applicationEvaluationService.findByApplicationId(input.id);
    return evaluations.map((ev) => ({
      id: ev.id,
      score1: ev.score1,
      score2: ev.score2,
      score3: ev.score3,
      totalScore: ev.totalScore,
      memo: ev.memo,
      evaluatedBy: ev.evaluatedBy ? { id: ev.evaluatedBy.id, name: ev.evaluatedBy.name } : null,
      createdAt: ev.createdAt,
    }));
  }),

  // Admin: Delete evaluation
  deleteEvaluation: adminProcedure
    .input(deleteEvaluationSchema)
    .mutation(async ({ ctx, input }) => {
      const evaluation = await ctx.applicationEvaluationService.findById(input.evaluationId);
      if (!evaluation) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: '평가를 찾을 수 없습니다.',
        });
      }

      if (evaluation.applicationId !== input.id) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: '해당 지원서의 평가가 아닙니다.',
        });
      }

      await ctx.applicationEvaluationService.delete(input.evaluationId);
      return { message: '평가가 삭제되었습니다.' };
    }),
});
