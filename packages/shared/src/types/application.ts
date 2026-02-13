import type { ApplicationStatus } from '../enums';

export interface Application {
  id: string;
  announcementId: string;
  userId: string;
  status: ApplicationStatus;
  attachment1Url: string | null;
  attachment2Url: string | null;
  referralSource: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ApplicationEvaluation {
  id: string;
  applicationId: string;
  score1: number;
  score2: number;
  score3: number;
  totalScore: number;
  memo: string | null;
  evaluatedById: string;
  createdAt: Date;
}
