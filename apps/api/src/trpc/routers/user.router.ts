import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import {
  updateUserProfileSchema,
  updateUserAccountStatusSchema,
  updateUserTagSchema,
  createUserNoteSchema,
  userListSchema,
} from '@beeoutbounder/shared';
import { router, protectedProcedure, adminProcedure } from '../middlewares/auth.middleware';

const idSchema = z.object({ id: z.string().uuid() });
const deleteNoteSchema = z.object({
  userId: z.string().uuid(),
  noteId: z.string().uuid(),
});

export const userRouter = router({
  // --- Protected (user) procedures ---

  me: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.userService.findById(ctx.user.id);
    if (!user) {
      throw new TRPCError({ code: 'NOT_FOUND', message: '사용자를 찾을 수 없습니다.' });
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

  updateMe: protectedProcedure.input(updateUserProfileSchema).mutation(async ({ ctx, input }) => {
    const user = await ctx.userService.findById(ctx.user.id);
    if (!user) {
      throw new TRPCError({ code: 'NOT_FOUND', message: '사용자를 찾을 수 없습니다.' });
    }

    const updateData: Record<string, any> = {};
    if (input.name !== undefined) updateData.name = input.name;
    if (input.phone !== undefined) updateData.phone = input.phone;
    if (input.residence !== undefined) updateData.residence = input.residence || null;
    if (input.activityStatus !== undefined) updateData.activityStatus = input.activityStatus;
    if (input.profileImage !== undefined) updateData.profileImage = input.profileImage || null;
    if (input.interestedRegions !== undefined)
      updateData.interestedRegions = input.interestedRegions;
    if (input.desiredJob !== undefined) updateData.desiredJob = input.desiredJob || null;
    if (input.skills !== undefined) updateData.skills = input.skills || null;
    if (input.marketingConsent !== undefined) updateData.marketingConsent = input.marketingConsent;

    const updated = await ctx.userService.update(ctx.user.id, updateData);
    return updated;
  }),

  myApplications: protectedProcedure.query(async ({ ctx }) => {
    const applications = await ctx.applicationService.findByUserId(ctx.user.id);
    return applications.map((app: any) => ({
      id: app.id,
      announcementId: app.announcementId,
      announcementName: app.announcement?.name ?? '',
      jobType: app.announcement?.jobType ?? '',
      regionSido: app.announcement?.program?.regionSido ?? '',
      attachment1Url: app.attachment1Url,
      attachment2Url: app.attachment2Url,
      status: app.status,
      createdAt: app.createdAt,
    }));
  }),

  myParticipations: protectedProcedure.query(async ({ ctx }) => {
    const participations = await ctx.participationService.findByUserId(ctx.user.id);
    return participations.map((p: any) => ({
      id: p.id,
      programId: p.programId,
      programName: p.program?.name ?? '',
      regionSido: p.program?.regionSido ?? '',
      activityStartDate: p.program?.activityStartDate,
      activityEndDate: p.program?.activityEndDate,
      status: p.status,
      createdAt: p.createdAt,
    }));
  }),

  // --- Admin procedures ---

  list: adminProcedure.input(userListSchema).query(async ({ ctx, input }) => {
    const [items, total] = await ctx.userService.findByFilter({
      search: input.search,
      activityStatus: input.activityStatus,
      tagType: input.tagType,
      tagValue: input.tagValue,
      programId: input.programId,
      page: input.page,
      limit: input.limit,
    });

    const itemsWithTags = await Promise.all(
      items.map(async (user: any) => {
        const tags = await ctx.userTagService.findByUserId(user.id);
        const specialHistoryTag = tags.find((t: any) => t.tagType === 'SPECIAL_HISTORY');
        const managementRiskTag = tags.find((t: any) => t.tagType === 'MANAGEMENT_RISK');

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
          accountStatus: user.accountStatus,
          marketingConsent: user.marketingConsent,
          lastLoginAt: user.lastLoginAt,
          createdAt: user.createdAt,
          specialHistory: specialHistoryTag?.tagValue ?? null,
          managementRisk: managementRiskTag?.tagValue ?? null,
        };
      }),
    );

    return { items: itemsWithTags, total, page: input.page, limit: input.limit };
  }),

  findById: adminProcedure.input(idSchema).query(async ({ ctx, input }) => {
    const user = await ctx.userService.findById(input.id);
    if (!user) {
      throw new TRPCError({ code: 'NOT_FOUND', message: '사용자를 찾을 수 없습니다.' });
    }

    const tags = await ctx.userTagService.findByUserId(input.id);
    const notes = await ctx.userNoteService.findByUserId(input.id);
    const applications = await ctx.applicationService.findByUserId(input.id);
    const participations = await ctx.participationService.findByUserId(input.id);

    const specialHistoryTag = tags.find((t: any) => t.tagType === 'SPECIAL_HISTORY');
    const managementRiskTag = tags.find((t: any) => t.tagType === 'MANAGEMENT_RISK');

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
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      specialHistory: specialHistoryTag?.tagValue ?? null,
      managementRisk: managementRiskTag?.tagValue ?? null,
      notes: notes.map((n: any) => ({
        id: n.id,
        content: n.content,
        createdByName: n.createdBy?.name ?? '',
        createdAt: n.createdAt,
      })),
      applications: applications.map((app: any) => ({
        id: app.id,
        announcementName: app.announcement?.name ?? '',
        jobType: app.announcement?.jobType ?? '',
        regionSido: app.announcement?.program?.regionSido ?? '',
        status: app.status,
        createdAt: app.createdAt,
      })),
      participations: participations.map((p: any) => ({
        id: p.id,
        programName: p.program?.name ?? '',
        regionSido: p.program?.regionSido ?? '',
        activityStartDate: p.program?.activityStartDate,
        activityEndDate: p.program?.activityEndDate,
        status: p.status,
      })),
    };
  }),

  changeAccountStatus: adminProcedure
    .input(updateUserAccountStatusSchema)
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.userService.findById(input.userId);
      if (!user) {
        throw new TRPCError({ code: 'NOT_FOUND', message: '사용자를 찾을 수 없습니다.' });
      }

      const updated = await ctx.userService.update(input.userId, {
        accountStatus: input.accountStatus,
      });
      return updated;
    }),

  updateTags: adminProcedure.input(updateUserTagSchema).mutation(async ({ ctx, input }) => {
    const user = await ctx.userService.findById(input.userId);
    if (!user) {
      throw new TRPCError({ code: 'NOT_FOUND', message: '사용자를 찾을 수 없습니다.' });
    }

    const tag = await ctx.userTagService.upsert({
      userId: input.userId,
      tagType: input.tagType,
      tagValue: input.tagValue ?? null,
      updatedById: ctx.user.id,
    });

    return {
      id: tag.id,
      tagType: tag.tagType,
      tagValue: tag.tagValue,
    };
  }),

  addNote: adminProcedure.input(createUserNoteSchema).mutation(async ({ ctx, input }) => {
    const user = await ctx.userService.findById(input.userId);
    if (!user) {
      throw new TRPCError({ code: 'NOT_FOUND', message: '사용자를 찾을 수 없습니다.' });
    }

    const note = await ctx.userNoteService.create({
      userId: input.userId,
      content: input.content,
      createdById: ctx.user.id,
    });

    return {
      id: note.id,
      content: note.content,
      createdAt: note.createdAt,
    };
  }),

  deleteNote: adminProcedure.input(deleteNoteSchema).mutation(async ({ ctx, input }) => {
    const note = await ctx.userNoteService.findById(input.noteId);
    if (!note) {
      throw new TRPCError({ code: 'NOT_FOUND', message: '메모를 찾을 수 없습니다.' });
    }
    if (note.userId !== input.userId) {
      throw new TRPCError({ code: 'BAD_REQUEST', message: '잘못된 요청입니다.' });
    }

    await ctx.userNoteService.delete(input.noteId);
    return { message: '메모가 삭제되었습니다.' };
  }),
});
