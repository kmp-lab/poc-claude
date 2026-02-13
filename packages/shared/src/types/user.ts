import type { AccountStatus, ActivityStatus, AdminStatus, AuthProvider, Gender } from '../enums';

export interface User {
  id: string;
  email: string;
  passwordHash: string | null;
  name: string;
  phone: string;
  birthDate: Date;
  gender: Gender;
  residence: string | null;
  profileImage: string | null;
  activityStatus: ActivityStatus;
  interestedRegions: string[] | null;
  desiredJob: string | null;
  skills: string | null;
  authProvider: AuthProvider;
  providerId: string | null;
  accountStatus: AccountStatus;
  marketingConsent: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Admin {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  phone: string;
  organization: string;
  status: AdminStatus;
  approvedBy: string | null;
  approvedAt: Date | null;
  createdAt: Date;
}
