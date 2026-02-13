import { z } from 'zod';

export const createInterviewSchema = z.object({
  title: z.string().min(1, '제목을 입력해주세요.'),
  description: z.string().min(1, '내용을 입력해주세요.'),
  thumbnailUrl: z.string().optional(),
  linkUrl: z.string().url('올바른 URL 형식이 아닙니다.'),
});
export type CreateInterviewInput = z.infer<typeof createInterviewSchema>;

export const updateInterviewSchema = createInterviewSchema.partial();
export type UpdateInterviewInput = z.infer<typeof updateInterviewSchema>;

export const interviewListSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
});
export type InterviewListInput = z.infer<typeof interviewListSchema>;
