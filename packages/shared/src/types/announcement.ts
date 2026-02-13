import type { PublishStatus, RecruitStatus } from '../enums';

export interface Announcement {
  id: string;
  programId: string;
  name: string;
  jobType: string;
  recruitCount: number;
  publishStatus: PublishStatus;
  recruitStatus: RecruitStatus;
  recruitStartDate: Date;
  recruitEndDate: Date;
  thumbnailUrl: string | null;
  detailContent: string | null;
  scheduleResult: string | null;
  scheduleTraining: string | null;
  scheduleOnsite: string | null;
  viewCount: number;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}
