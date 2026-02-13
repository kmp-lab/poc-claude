import { z } from 'zod';
import { AccountStatus, ActivityStatus, TagType } from '../enums';

export const updateUserProfileSchema = z.object({
  name: z.string().min(1, '이름을 입력해주세요.').optional(),
  phone: z.string().min(1, '연락처를 입력해주세요.').optional(),
  residence: z.string().optional(),
  activityStatus: z.enum([ActivityStatus.DEFAULT]).optional(),
  profileImage: z.string().optional(),
  interestedRegions: z.array(z.string()).optional(),
  desiredJob: z.string().optional(),
  skills: z.string().optional(),
  marketingConsent: z.boolean().optional(),
});
export type UpdateUserProfileInput = z.infer<typeof updateUserProfileSchema>;

export const updateUserAccountStatusSchema = z.object({
  userId: z.string().uuid(),
  accountStatus: z.enum([AccountStatus.ACTIVE, AccountStatus.INACTIVE]),
});
export type UpdateUserAccountStatusInput = z.infer<typeof updateUserAccountStatusSchema>;

export const updateUserTagSchema = z.object({
  userId: z.string().uuid(),
  tagType: z.enum([TagType.SPECIAL_HISTORY, TagType.MANAGEMENT_RISK]),
  tagValue: z.string().optional(),
});
export type UpdateUserTagInput = z.infer<typeof updateUserTagSchema>;

export const createUserNoteSchema = z.object({
  userId: z.string().uuid(),
  content: z.string().min(1, '메모 내용을 입력해주세요.'),
});
export type CreateUserNoteInput = z.infer<typeof createUserNoteSchema>;

export const userListSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
  search: z.string().optional(),
  activityStatus: z.enum([ActivityStatus.DEFAULT]).optional(),
  tagType: z.enum([TagType.SPECIAL_HISTORY, TagType.MANAGEMENT_RISK]).optional(),
  tagValue: z.string().optional(),
  programId: z.string().uuid().optional(),
});
export type UserListInput = z.infer<typeof userListSchema>;
