import { ParticipationStatus } from '../enums';
import type { Participation } from '../types/participation';

export const ParticipationDomain = {
  createFromApplication(
    userId: string,
    programId: string,
    announcementId: string,
    activityStartDate: Date,
    now: Date = new Date(),
  ): Pick<Participation, 'userId' | 'programId' | 'announcementId' | 'status'> {
    const start = new Date(activityStartDate);
    start.setHours(0, 0, 0, 0);

    return {
      userId,
      programId,
      announcementId,
      status: now < start ? ParticipationStatus.UPCOMING : ParticipationStatus.ACTIVE,
    };
  },

  calculateStatus(
    activityStartDate: Date,
    activityEndDate: Date,
    currentStatus: ParticipationStatus,
    now: Date = new Date(),
  ): ParticipationStatus {
    // 수료/중도이탈은 운영자가 수동 설정한 최종 상태
    if (
      currentStatus === ParticipationStatus.COMPLETED ||
      currentStatus === ParticipationStatus.DROPPED
    ) {
      return currentStatus;
    }

    const start = new Date(activityStartDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(activityEndDate);
    end.setHours(23, 59, 59, 999);

    if (now < start) return ParticipationStatus.UPCOMING;
    if (now <= end) return ParticipationStatus.ACTIVE;
    return ParticipationStatus.ENDED;
  },
} as const;
