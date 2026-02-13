import type { ApplicationStatus } from '../enums';
import { PublishStatus, RecruitStatus } from '../enums';
import { APPLICATION_STATUS_TRANSITIONS } from '../constants';
import type { Announcement } from '../types/announcement';

export const ApplicationDomain = {
  validateStatusTransition(current: ApplicationStatus, next: ApplicationStatus): void {
    const allowed = APPLICATION_STATUS_TRANSITIONS[current];
    if (!allowed?.includes(next)) {
      throw new Error(`${current}에서 ${next}(으)로 상태를 변경할 수 없습니다.`);
    }
  },

  getAvailableTransitions(current: ApplicationStatus): readonly ApplicationStatus[] {
    return APPLICATION_STATUS_TRANSITIONS[current] ?? [];
  },

  canApply(announcement: Pick<Announcement, 'publishStatus' | 'recruitStatus'>): boolean {
    return (
      announcement.publishStatus === PublishStatus.PUBLISHED &&
      announcement.recruitStatus === RecruitStatus.RECRUITING
    );
  },
} as const;
