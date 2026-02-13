import { PublishStatus, RecruitStatus } from '../enums';
import type { Announcement } from '../types/announcement';

export const AnnouncementDomain = {
  calculateDday(recruitEndDate: Date, now: Date = new Date()): number {
    const end = new Date(recruitEndDate);
    end.setHours(23, 59, 59, 999);
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);
    const diffMs = end.getTime() - today.getTime();
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  },

  formatDday(recruitEndDate: Date, now: Date = new Date()): string {
    const dday = AnnouncementDomain.calculateDday(recruitEndDate, now);
    if (dday < 0) return '마감';
    if (dday === 0) return 'D-day';
    return `D-${dday}`;
  },

  canPublish(
    announcement: Pick<
      Announcement,
      'name' | 'jobType' | 'recruitCount' | 'recruitStartDate' | 'recruitEndDate'
    >,
  ): boolean {
    return !!(
      announcement.name &&
      announcement.jobType &&
      announcement.recruitCount > 0 &&
      announcement.recruitStartDate &&
      announcement.recruitEndDate
    );
  },

  canRecruit(announcement: Pick<Announcement, 'publishStatus' | 'recruitStatus'>): boolean {
    return (
      announcement.publishStatus === PublishStatus.PUBLISHED &&
      announcement.recruitStatus === RecruitStatus.RECRUITING
    );
  },

  calculateRecruitStatus(
    recruitStartDate: Date,
    recruitEndDate: Date,
    now: Date = new Date(),
  ): RecruitStatus {
    const start = new Date(recruitStartDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(recruitEndDate);
    end.setHours(23, 59, 59, 999);

    if (now < start) return RecruitStatus.UPCOMING;
    if (now <= end) return RecruitStatus.RECRUITING;
    return RecruitStatus.CLOSED;
  },
} as const;
