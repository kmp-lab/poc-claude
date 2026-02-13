import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import {
  ProgramDomain,
  ParticipationDomain,
  ParticipationStatus,
  createProgramSchema,
  updateProgramSchema,
} from '@beeoutbounder/shared';
import { router, adminProcedure } from '../middlewares/auth.middleware';

export const programRouter = router({
  create: adminProcedure.input(createProgramSchema).mutation(async ({ ctx, input }) => {
    const program = await ctx.programService.create({
      name: input.name,
      host: input.host,
      organizer: input.organizer,
      activityStartDate: new Date(input.activityStartDate),
      activityEndDate: new Date(input.activityEndDate),
      regionSido: input.regionSido,
      regionSigungu: input.regionSigungu || null,
      benefits: input.benefits || null,
      createdById: ctx.user.id,
    });

    return {
      id: program.id,
      name: program.name,
    };
  }),

  list: adminProcedure
    .input(
      z.object({
        page: z.number().int().positive().default(1),
        limit: z.number().int().positive().max(100).default(20),
        search: z.string().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const [items, total] = await ctx.programService.findByFilter({
        page: input.page,
        limit: input.limit,
        search: input.search,
      });

      return {
        items: items.map((p) => ({
          id: p.id,
          name: p.name,
          host: p.host,
          organizer: p.organizer,
          activityStartDate: p.activityStartDate,
          activityEndDate: p.activityEndDate,
          regionSido: p.regionSido,
          regionSigungu: p.regionSigungu,
          benefits: p.benefits,
          status: ProgramDomain.calculateStatus(p.activityStartDate, p.activityEndDate),
          createdBy: p.createdBy ? { id: p.createdBy.id, name: p.createdBy.name } : null,
          createdAt: p.createdAt,
          updatedAt: p.updatedAt,
        })),
        total,
        page: input.page,
        limit: input.limit,
        totalPages: Math.ceil(total / input.limit),
      };
    }),

  findById: adminProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const program = await ctx.programService.findById(input.id);
      if (!program) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: '프로그램을 찾을 수 없습니다.',
        });
      }

      return {
        id: program.id,
        name: program.name,
        host: program.host,
        organizer: program.organizer,
        activityStartDate: program.activityStartDate,
        activityEndDate: program.activityEndDate,
        regionSido: program.regionSido,
        regionSigungu: program.regionSigungu,
        benefits: program.benefits,
        status: ProgramDomain.calculateStatus(program.activityStartDate, program.activityEndDate),
        announcements: (program.announcements ?? []).map((a) => ({
          id: a.id,
          name: a.name,
          jobType: a.jobType,
          recruitStatus: a.recruitStatus,
          recruitCount: a.recruitCount,
        })),
        createdBy: program.createdBy
          ? { id: program.createdBy.id, name: program.createdBy.name }
          : null,
        createdAt: program.createdAt,
        updatedAt: program.updatedAt,
      };
    }),

  update: adminProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        data: updateProgramSchema,
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.programService.findById(input.id);
      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: '프로그램을 찾을 수 없습니다.',
        });
      }

      const updateData: Record<string, unknown> = {};
      if (input.data.name !== undefined) updateData.name = input.data.name;
      if (input.data.host !== undefined) updateData.host = input.data.host;
      if (input.data.organizer !== undefined) updateData.organizer = input.data.organizer;
      if (input.data.activityStartDate !== undefined)
        updateData.activityStartDate = new Date(input.data.activityStartDate);
      if (input.data.activityEndDate !== undefined)
        updateData.activityEndDate = new Date(input.data.activityEndDate);
      if (input.data.regionSido !== undefined) updateData.regionSido = input.data.regionSido;
      if (input.data.regionSigungu !== undefined)
        updateData.regionSigungu = input.data.regionSigungu || null;
      if (input.data.benefits !== undefined) updateData.benefits = input.data.benefits || null;

      const updated = await ctx.programService.update(input.id, updateData);
      if (!updated) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: '수정 처리 중 오류가 발생했습니다.',
        });
      }

      return { id: updated.id, name: updated.name };
    }),

  delete: adminProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.programService.findById(input.id);
      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: '프로그램을 찾을 수 없습니다.',
        });
      }

      await ctx.programService.delete(input.id);
      return { message: '프로그램이 삭제되었습니다.' };
    }),

  listParticipants: adminProcedure
    .input(z.object({ programId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const program = await ctx.programService.findById(input.programId);
      if (!program) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: '프로그램을 찾을 수 없습니다.',
        });
      }

      const participations = await ctx.participationService.findByProgramId(input.programId);

      const result = await Promise.all(
        participations.map(async (p) => {
          const evaluation = await ctx.programEvaluationService.findByParticipationId(p.id);
          const computedStatus = ParticipationDomain.calculateStatus(
            program.activityStartDate,
            program.activityEndDate,
            p.status as any,
          );

          return {
            id: p.id,
            userId: p.userId,
            userName: p.user?.name ?? '',
            announcementName: p.announcement?.name ?? '',
            jobType: (p.announcement as any)?.jobType ?? '',
            status: computedStatus,
            evaluation: evaluation
              ? {
                  totalScore: evaluation.totalScore,
                  role: evaluation.role,
                  comment: evaluation.comment,
                  evaluatedBy: evaluation.evaluatedBy
                    ? { id: evaluation.evaluatedBy.id, name: evaluation.evaluatedBy.name }
                    : null,
                }
              : null,
          };
        }),
      );

      return result;
    }),

  evaluateParticipant: adminProcedure
    .input(
      z.object({
        participationId: z.string().uuid(),
        criteriaScores: z.record(z.string(), z.number()),
        totalScore: z.number().int().min(0),
        role: z.string().optional(),
        comment: z.string().optional(),
        participationStatus: z
          .enum([
            ParticipationStatus.COMPLETED,
            ParticipationStatus.DROPPED,
            ParticipationStatus.UPCOMING,
            ParticipationStatus.ACTIVE,
            ParticipationStatus.ENDED,
          ])
          .optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const participation = await ctx.participationService.findById(input.participationId);
      if (!participation) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: '참여 정보를 찾을 수 없습니다.',
        });
      }

      const evaluation = await ctx.programEvaluationService.upsert({
        participationId: input.participationId,
        criteriaScores: input.criteriaScores,
        totalScore: input.totalScore,
        role: input.role || null,
        comment: input.comment || null,
        evaluatedById: ctx.user.id,
      });

      if (input.participationStatus) {
        await ctx.participationService.updateStatus(
          input.participationId,
          input.participationStatus,
        );
      }

      return {
        id: evaluation.id,
        totalScore: evaluation.totalScore,
      };
    }),
});
