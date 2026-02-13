import { z } from 'zod';
import { PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH } from '../constants';
import { Gender, AuthProvider } from '../enums';

const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `비밀번호는 ${PASSWORD_MIN_LENGTH}자 이상이어야 합니다.`)
  .max(PASSWORD_MAX_LENGTH, `비밀번호는 ${PASSWORD_MAX_LENGTH}자 이하여야 합니다.`)
  .regex(/[a-zA-Z]/, '영문을 포함해야 합니다.')
  .regex(/[0-9]/, '숫자를 포함해야 합니다.')
  .regex(/[^a-zA-Z0-9]/, '특수기호를 포함해야 합니다.');

export const signupSchema = z.object({
  email: z.string().email('올바른 이메일 형식이 아닙니다.'),
  password: passwordSchema,
  name: z.string().min(1, '이름을 입력해주세요.'),
  phone: z.string().min(1, '연락처를 입력해주세요.'),
  birthDate: z.string().min(1, '생년월일을 입력해주세요.'),
  gender: z.enum([Gender.MALE, Gender.FEMALE]),
  residence: z.string().optional(),
  interestedRegions: z.array(z.string()).optional(),
  desiredJob: z.string().optional(),
  skills: z.string().optional(),
  marketingConsent: z.boolean().default(false),
});
export type SignupInput = z.infer<typeof signupSchema>;

export const loginSchema = z.object({
  email: z.string().email('올바른 이메일 형식이 아닙니다.'),
  password: z.string().min(1, '비밀번호를 입력해주세요.'),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const oauthLoginSchema = z.object({
  provider: z.enum([AuthProvider.KAKAO, AuthProvider.GOOGLE]),
  code: z.string().min(1),
});
export type OAuthLoginInput = z.infer<typeof oauthLoginSchema>;

export const passwordResetRequestSchema = z.object({
  email: z.string().email('올바른 이메일 형식이 아닙니다.'),
});
export type PasswordResetRequestInput = z.infer<typeof passwordResetRequestSchema>;

export const passwordResetConfirmSchema = z.object({
  token: z.string().min(1),
  newPassword: passwordSchema,
});
export type PasswordResetConfirmInput = z.infer<typeof passwordResetConfirmSchema>;

export const adminSignupSchema = z.object({
  email: z.string().email('올바른 이메일 형식이 아닙니다.'),
  password: passwordSchema,
  name: z.string().min(1, '이름을 입력해주세요.'),
  phone: z.string().min(1, '연락처를 입력해주세요.'),
});
export type AdminSignupInput = z.infer<typeof adminSignupSchema>;

export const adminLoginSchema = z.object({
  email: z.string().email('올바른 이메일 형식이 아닙니다.'),
  password: z.string().min(1, '비밀번호를 입력해주세요.'),
});
export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
