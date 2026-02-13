import type { ParticipationStatus } from '../enums';

export interface Participation {
  id: string;
  userId: string;
  programId: string;
  announcementId: string;
  status: ParticipationStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProgramEvaluation {
  id: string;
  participationId: string;
  criteriaScores: Record<string, number>;
  totalScore: number;
  role: string | null;
  comment: string | null;
  evaluatedById: string;
  createdAt: Date;
  updatedAt: Date;
}
