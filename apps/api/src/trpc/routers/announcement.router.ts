import { TRPCError } from '@trpc/server';
import {
  createAnnouncementSchema,
  updateAnnouncementSchema,
  announcementListSchema,
  PublishStatus,
  RecruitStatus,
  AnnouncementDomain,
} from '@beeoutbounder/shared';
import { z } from 'zod';
import { router, publicProcedure, adminProcedure } from '../middlewares/auth.middleware';

const idSchema = z.object({ id: z.string().uuid() });

export const announcementRouter = router({
  // --- Admin procedures ---

  create: adminProcedure.input(createAnnouncementSchema).mutation(async ({ ctx, input }) => {
    const announcement = await ctx.announcementService.create({
      ...input,
      recruitStartDate: new Date(input.recruitStartDate),
      recruitEndDate: new Date(input.recruitEndDate),
      thumbnailUrl: input.thumbnailUrl || null,
      detailContent: input.detailContent || null,
      scheduleResult: input.scheduleResult || null,
      scheduleTraining: input.scheduleTraining || null,
      scheduleOnsite: input.scheduleOnsite || null,
      createdById: ctx.user.id,
    });

    return announcement;
  }),

  adminList: adminProcedure.input(announcementListSchema).query(async ({ ctx, input }) => {
    const [items, total] = await ctx.announcementService.findByFilter({
      recruitStatus: input.recruitStatus,
      page: input.page,
      limit: input.limit,
    });

    const itemsWithStats = await Promise.all(
      items.map(async (item) => {
        const applicationCount = await ctx.announcementService.countApplications(item.id);
        const conversionRate =
          item.viewCount > 0 ? Math.round((applicationCount / item.viewCount) * 10000) / 100 : 0;

        return {
          id: item.id,
          programId: item.programId,
          programName: item.program?.name ?? '',
          name: item.name,
          jobType: item.jobType,
          recruitCount: item.recruitCount,
          publishStatus: item.publishStatus,
          recruitStatus: item.recruitStatus,
          recruitStartDate: item.recruitStartDate,
          recruitEndDate: item.recruitEndDate,
          thumbnailUrl: item.thumbnailUrl,
          viewCount: item.viewCount,
          applicationCount,
          conversionRate,
          regionSido: item.program?.regionSido ?? '',
          createdByName: item.createdBy?.name ?? '',
          dday: AnnouncementDomain.formatDday(item.recruitEndDate),
          createdAt: item.createdAt,
        };
      }),
    );

    return { items: itemsWithStats, total, page: input.page, limit: input.limit };
  }),

  findById: adminProcedure.input(idSchema).query(async ({ ctx, input }) => {
    const announcement = await ctx.announcementService.findById(input.id);
    if (!announcement) {
      throw new TRPCError({ code: 'NOT_FOUND', message: '공고를 찾을 수 없습니다.' });
    }

    return {
      id: announcement.id,
      programId: announcement.programId,
      programName: announcement.program?.name ?? '',
      name: announcement.name,
      jobType: announcement.jobType,
      recruitCount: announcement.recruitCount,
      publishStatus: announcement.publishStatus,
      recruitStatus: announcement.recruitStatus,
      recruitStartDate: announcement.recruitStartDate,
      recruitEndDate: announcement.recruitEndDate,
      thumbnailUrl: announcement.thumbnailUrl,
      detailContent: announcement.detailContent,
      scheduleResult: announcement.scheduleResult,
      scheduleTraining: announcement.scheduleTraining,
      scheduleOnsite: announcement.scheduleOnsite,
      viewCount: announcement.viewCount,
      createdById: announcement.createdById,
      createdByName: announcement.createdBy?.name ?? '',
      createdAt: announcement.createdAt,
      updatedAt: announcement.updatedAt,
    };
  }),

  update: adminProcedure
    .input(z.object({ id: z.string().uuid() }).merge(updateAnnouncementSchema))
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;

      const existing = await ctx.announcementService.findById(id);
      if (!existing) {
        throw new TRPCError({ code: 'NOT_FOUND', message: '공고를 찾을 수 없습니다.' });
      }

      if (data.recruitStatus === RecruitStatus.RECRUITING && data.recruitEndDate) {
        const endDate = new Date(data.recruitEndDate);
        endDate.setHours(23, 59, 59, 999);
        if (endDate < new Date()) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: '모집 종료일은 현재 시점 이후여야 합니다.',
          });
        }
      }

      const updateData: Record<string, any> = { ...data };
      if (data.recruitStartDate) {
        updateData.recruitStartDate = new Date(data.recruitStartDate);
      }
      if (data.recruitEndDate) {
        updateData.recruitEndDate = new Date(data.recruitEndDate);
      }
      // Handle optional string fields - convert undefined to leave unchanged
      if (data.thumbnailUrl !== undefined) updateData.thumbnailUrl = data.thumbnailUrl || null;
      if (data.detailContent !== undefined) updateData.detailContent = data.detailContent || null;
      if (data.scheduleResult !== undefined)
        updateData.scheduleResult = data.scheduleResult || null;
      if (data.scheduleTraining !== undefined)
        updateData.scheduleTraining = data.scheduleTraining || null;
      if (data.scheduleOnsite !== undefined)
        updateData.scheduleOnsite = data.scheduleOnsite || null;

      const updated = await ctx.announcementService.update(id, updateData);
      return updated;
    }),

  duplicate: adminProcedure.input(idSchema).mutation(async ({ ctx, input }) => {
    try {
      const duplicated = await ctx.announcementService.duplicate(input.id, ctx.user.id);
      return duplicated;
    } catch {
      throw new TRPCError({ code: 'NOT_FOUND', message: '공고를 찾을 수 없습니다.' });
    }
  }),

  delete: adminProcedure.input(idSchema).mutation(async ({ ctx, input }) => {
    const existing = await ctx.announcementService.findById(input.id);
    if (!existing) {
      throw new TRPCError({ code: 'NOT_FOUND', message: '공고를 찾을 수 없습니다.' });
    }

    await ctx.announcementService.delete(input.id);
    return { message: '공고가 삭제되었습니다.' };
  }),

  // --- Public procedures ---

  list: publicProcedure.input(announcementListSchema).query(async ({ ctx, input }) => {
    const [items, total] = await ctx.announcementService.findByFilter({
      publishStatus: PublishStatus.PUBLISHED,
      recruitStatus: input.recruitStatus,
      page: input.page,
      limit: input.limit,
    });

    return {
      items: items.map((item) => ({
        id: item.id,
        name: item.name,
        jobType: item.jobType,
        recruitCount: item.recruitCount,
        recruitStatus: item.recruitStatus,
        recruitStartDate: item.recruitStartDate,
        recruitEndDate: item.recruitEndDate,
        thumbnailUrl: item.thumbnailUrl,
        regionSido: item.program?.regionSido ?? '',
        benefits: item.program?.benefits ?? [],
        dday: AnnouncementDomain.formatDday(item.recruitEndDate),
        createdAt: item.createdAt,
      })),
      total,
      page: input.page,
      limit: input.limit,
    };
  }),

  detail: publicProcedure.input(idSchema).query(async ({ ctx, input }) => {
    const announcement = await ctx.announcementService.findById(input.id);
    if (!announcement) {
      throw new TRPCError({ code: 'NOT_FOUND', message: '공고를 찾을 수 없습니다.' });
    }

    if (announcement.publishStatus !== PublishStatus.PUBLISHED) {
      throw new TRPCError({ code: 'NOT_FOUND', message: '공고를 찾을 수 없습니다.' });
    }

    await ctx.announcementService.incrementViewCount(input.id);

    return {
      id: announcement.id,
      name: announcement.name,
      jobType: announcement.jobType,
      recruitCount: announcement.recruitCount,
      publishStatus: announcement.publishStatus,
      recruitStatus: announcement.recruitStatus,
      recruitStartDate: announcement.recruitStartDate,
      recruitEndDate: announcement.recruitEndDate,
      thumbnailUrl: announcement.thumbnailUrl,
      detailContent: announcement.detailContent,
      scheduleResult: announcement.scheduleResult,
      scheduleTraining: announcement.scheduleTraining,
      scheduleOnsite: announcement.scheduleOnsite,
      viewCount: announcement.viewCount + 1,
      dday: AnnouncementDomain.formatDday(announcement.recruitEndDate),
      canApply: AnnouncementDomain.canRecruit(announcement as any),
      program: announcement.program
        ? {
            name: announcement.program.name,
            host: announcement.program.host,
            organizer: announcement.program.organizer,
            regionSido: announcement.program.regionSido,
            regionSigungu: announcement.program.regionSigungu,
            activityStartDate: announcement.program.activityStartDate,
            activityEndDate: announcement.program.activityEndDate,
            benefits: announcement.program.benefits,
          }
        : null,
      createdAt: announcement.createdAt,
    };
  }),
});
