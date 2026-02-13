import type { ProgramStatus } from '../types/program';

export const ProgramDomain = {
  calculateStatus(
    activityStartDate: Date,
    activityEndDate: Date,
    now: Date = new Date(),
  ): ProgramStatus {
    const start = new Date(activityStartDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(activityEndDate);
    end.setHours(23, 59, 59, 999);

    if (now < start) return 'UPCOMING';
    if (now <= end) return 'ACTIVE';
    return 'ENDED';
  },
} as const;
