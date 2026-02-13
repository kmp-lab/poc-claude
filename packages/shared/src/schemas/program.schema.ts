import { z } from 'zod';

export const createProgramSchema = z.object({
  name: z.string().min(1, '프로그램명을 입력해주세요.'),
  host: z.string().min(1, '주최를 입력해주세요.'),
  organizer: z.string().min(1, '주관을 입력해주세요.'),
  activityStartDate: z.string().min(1, '활동 시작일을 입력해주세요.'),
  activityEndDate: z.string().min(1, '활동 종료일을 입력해주세요.'),
  regionSido: z.string().min(1, '시/도를 선택해주세요.'),
  regionSigungu: z.string().optional(),
  benefits: z.array(z.string()).optional(),
});
export type CreateProgramInput = z.infer<typeof createProgramSchema>;

export const updateProgramSchema = createProgramSchema.partial();
export type UpdateProgramInput = z.infer<typeof updateProgramSchema>;

export const programListSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
});
export type ProgramListInput = z.infer<typeof programListSchema>;
