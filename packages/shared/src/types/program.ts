export interface Program {
  id: string;
  name: string;
  host: string;
  organizer: string;
  activityStartDate: Date;
  activityEndDate: Date;
  regionSido: string;
  regionSigungu: string | null;
  benefits: string[] | null;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}

export const ProgramStatus = {
  UPCOMING: 'UPCOMING',
  ACTIVE: 'ACTIVE',
  ENDED: 'ENDED',
} as const;
export type ProgramStatus = (typeof ProgramStatus)[keyof typeof ProgramStatus];
