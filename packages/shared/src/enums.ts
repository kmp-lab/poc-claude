// Gender
export const Gender = {
  MALE: 'MALE',
  FEMALE: 'FEMALE',
} as const;
export type Gender = (typeof Gender)[keyof typeof Gender];

// AuthProvider
export const AuthProvider = {
  EMAIL: 'EMAIL',
  KAKAO: 'KAKAO',
  GOOGLE: 'GOOGLE',
} as const;
export type AuthProvider = (typeof AuthProvider)[keyof typeof AuthProvider];

// AccountStatus
export const AccountStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  WITHDRAWN: 'WITHDRAWN',
} as const;
export type AccountStatus = (typeof AccountStatus)[keyof typeof AccountStatus];

// ActivityStatus (placeholder - [비커넥트랩] 정의 필요)
export const ActivityStatus = {
  DEFAULT: 'DEFAULT',
} as const;
export type ActivityStatus = (typeof ActivityStatus)[keyof typeof ActivityStatus];

// AdminStatus
export const AdminStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
} as const;
export type AdminStatus = (typeof AdminStatus)[keyof typeof AdminStatus];

// PublishStatus
export const PublishStatus = {
  PUBLISHED: 'PUBLISHED',
  UNPUBLISHED: 'UNPUBLISHED',
} as const;
export type PublishStatus = (typeof PublishStatus)[keyof typeof PublishStatus];

// RecruitStatus
export const RecruitStatus = {
  UPCOMING: 'UPCOMING',
  RECRUITING: 'RECRUITING',
  CLOSED: 'CLOSED',
} as const;
export type RecruitStatus = (typeof RecruitStatus)[keyof typeof RecruitStatus];

// ApplicationStatus
export const ApplicationStatus = {
  SUBMITTED: 'SUBMITTED',
  FIRST_PASS: 'FIRST_PASS',
  FINAL_PASS: 'FINAL_PASS',
  REJECTED: 'REJECTED',
} as const;
export type ApplicationStatus = (typeof ApplicationStatus)[keyof typeof ApplicationStatus];

// ParticipationStatus
export const ParticipationStatus = {
  UPCOMING: 'UPCOMING',
  ACTIVE: 'ACTIVE',
  ENDED: 'ENDED',
  COMPLETED: 'COMPLETED',
  DROPPED: 'DROPPED',
} as const;
export type ParticipationStatus = (typeof ParticipationStatus)[keyof typeof ParticipationStatus];

// TagType
export const TagType = {
  SPECIAL_HISTORY: 'SPECIAL_HISTORY',
  MANAGEMENT_RISK: 'MANAGEMENT_RISK',
} as const;
export type TagType = (typeof TagType)[keyof typeof TagType];
