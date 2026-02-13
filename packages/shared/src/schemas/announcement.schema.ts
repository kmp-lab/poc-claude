import { z } from 'zod';
import { PublishStatus, RecruitStatus } from '../enums';

export const createAnnouncementSchema = z.object({
  programId: z.string().uuid('프로그램을 선택해주세요.'),
  name: z.string().min(1, '공고명을 입력해주세요.'),
  jobType: z.string().min(1, '직무 유형을 입력해주세요.'),
  recruitCount: z.number().int().positive('모집 인원은 1 이상이어야 합니다.'),
  publishStatus: z
    .enum([PublishStatus.PUBLISHED, PublishStatus.UNPUBLISHED])
    .default(PublishStatus.UNPUBLISHED),
  recruitStatus: z
    .enum([RecruitStatus.UPCOMING, RecruitStatus.RECRUITING, RecruitStatus.CLOSED])
    .default(RecruitStatus.UPCOMING),
  recruitStartDate: z.string().min(1, '모집 시작일을 입력해주세요.'),
  recruitEndDate: z.string().min(1, '모집 종료일을 입력해주세요.'),
  thumbnailUrl: z.string().optional(),
  detailContent: z.string().optional(),
  scheduleResult: z.string().optional(),
  scheduleTraining: z.string().optional(),
  scheduleOnsite: z.string().optional(),
});
export type CreateAnnouncementInput = z.infer<typeof createAnnouncementSchema>;

export const updateAnnouncementSchema = createAnnouncementSchema.partial();
export type UpdateAnnouncementInput = z.infer<typeof updateAnnouncementSchema>;

export const announcementListSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
  recruitStatus: z
    .enum([RecruitStatus.UPCOMING, RecruitStatus.RECRUITING, RecruitStatus.CLOSED])
    .optional(),
});
export type AnnouncementListInput = z.infer<typeof announcementListSchema>;
