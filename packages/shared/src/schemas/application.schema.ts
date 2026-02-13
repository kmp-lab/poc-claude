import { z } from 'zod';
import { ApplicationStatus } from '../enums';
import { EVALUATION_MEMO_MAX_LENGTH } from '../constants';

export const createApplicationSchema = z.object({
  announcementId: z.string().uuid('공고를 선택해주세요.'),
  attachment1Url: z.string().min(1, '지원서 파일을 첨부해주세요.'),
  attachment2Url: z.string().optional(),
  referralSource: z.string().optional(),
});
export type CreateApplicationInput = z.infer<typeof createApplicationSchema>;

export const changeApplicationStatusSchema = z.object({
  id: z.string().uuid(),
  newStatus: z.enum([
    ApplicationStatus.SUBMITTED,
    ApplicationStatus.FIRST_PASS,
    ApplicationStatus.FINAL_PASS,
    ApplicationStatus.REJECTED,
  ]),
});
export type ChangeApplicationStatusInput = z.infer<typeof changeApplicationStatusSchema>;

export const applicationEvaluationSchema = z.object({
  applicationId: z.string().uuid(),
  score1: z.number().int().min(0),
  score2: z.number().int().min(0),
  score3: z.number().int().min(0),
  memo: z
    .string()
    .max(EVALUATION_MEMO_MAX_LENGTH, `메모는 ${EVALUATION_MEMO_MAX_LENGTH}자 이하여야 합니다.`)
    .optional(),
});
export type ApplicationEvaluationInput = z.infer<typeof applicationEvaluationSchema>;

export const applicationListSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
  statuses: z
    .array(
      z.enum([
        ApplicationStatus.SUBMITTED,
        ApplicationStatus.FIRST_PASS,
        ApplicationStatus.FINAL_PASS,
        ApplicationStatus.REJECTED,
      ]),
    )
    .optional(),
  announcementIds: z.array(z.string().uuid()).optional(),
});
export type ApplicationListInput = z.infer<typeof applicationListSchema>;
