import { ApplicationStatus, ParticipationStatus } from './enums';

/**
 * 지원 상태 전환 규칙
 * key: 현재 상태, value: 전환 가능한 상태 목록
 *
 * SUBMITTED -> FIRST_PASS, FINAL_PASS, REJECTED
 * FIRST_PASS -> FINAL_PASS, REJECTED
 * FINAL_PASS -> REJECTED
 * REJECTED -> FIRST_PASS, FINAL_PASS
 */
export const APPLICATION_STATUS_TRANSITIONS: Record<
  ApplicationStatus,
  readonly ApplicationStatus[]
> = {
  [ApplicationStatus.SUBMITTED]: [
    ApplicationStatus.FIRST_PASS,
    ApplicationStatus.FINAL_PASS,
    ApplicationStatus.REJECTED,
  ],
  [ApplicationStatus.FIRST_PASS]: [ApplicationStatus.FINAL_PASS, ApplicationStatus.REJECTED],
  [ApplicationStatus.FINAL_PASS]: [ApplicationStatus.REJECTED],
  [ApplicationStatus.REJECTED]: [ApplicationStatus.FIRST_PASS, ApplicationStatus.FINAL_PASS],
} as const;

/**
 * 참여 상태 전환 규칙 (운영자 수동 변경 가능한 것만)
 */
export const PARTICIPATION_STATUS_TRANSITIONS: Record<
  ParticipationStatus,
  readonly ParticipationStatus[]
> = {
  [ParticipationStatus.UPCOMING]: [ParticipationStatus.ACTIVE, ParticipationStatus.DROPPED],
  [ParticipationStatus.ACTIVE]: [ParticipationStatus.COMPLETED, ParticipationStatus.DROPPED],
  [ParticipationStatus.ENDED]: [ParticipationStatus.COMPLETED, ParticipationStatus.DROPPED],
  [ParticipationStatus.COMPLETED]: [],
  [ParticipationStatus.DROPPED]: [],
} as const;

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 16;
export const EVALUATION_MEMO_MAX_LENGTH = 200;
export const PAGINATION_DEFAULT_LIMIT = 10;

export const BENEFITS_OPTIONS = [
  '숙소 제공',
  '활동비 지급',
  '지역/직무 교육',
  '전문가/임직원 멘토링',
  '수료증 및 인증서',
  '인턴십 기회',
  '왕복 교통비',
] as const;

/**
 * 활동 상태 옵션 [비커넥트랩 - placeholder]
 * 추후 비커넥트랩에서 확정 후 값 교체
 */
export const ACTIVITY_STATUS_OPTIONS = [{ value: 'DEFAULT', label: '기본' }] as const;

/**
 * 특정 이력 옵션 [비커넥트랩 - placeholder]
 * 추후 비커넥트랩에서 확정 후 값 교체
 */
export const SPECIAL_HISTORY_OPTIONS = [
  { value: '', label: '없음' },
  { value: 'PLACEHOLDER_1', label: '특정이력 1' },
  { value: 'PLACEHOLDER_2', label: '특정이력 2' },
] as const;

/**
 * 관리 리스크 옵션 [비커넥트랩 - placeholder]
 * 추후 비커넥트랩에서 확정 후 값 교체
 */
export const MANAGEMENT_RISK_OPTIONS = [
  { value: '', label: '없음' },
  { value: 'PLACEHOLDER_1', label: '관리리스크 1' },
  { value: 'PLACEHOLDER_2', label: '관리리스크 2' },
] as const;

/**
 * 인지 경로 옵션 (지원서 작성 시)
 */
export const REFERRAL_SOURCE_OPTIONS = [
  '포털 검색',
  'SNS (인스타그램, 페이스북 등)',
  '지인 소개',
  '학교/기관 안내',
  '기타',
] as const;

/**
 * 시드 관리자 계정 정보
 */
export const SEED_ADMIN_EMAIL = 'admin@beeconnectlab.com';
export const SEED_ADMIN_PASSWORD = 'Admin1234!';
