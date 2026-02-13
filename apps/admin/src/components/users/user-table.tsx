'use client';

import Link from 'next/link';
import { Badge } from '@beeoutbounder/ui';
import { AccountStatus, Gender, formatDateTime } from '@beeoutbounder/shared';
import { DataTable, type ColumnDef } from '@/components/shared/data-table';

interface UserRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  gender: string;
  birthDate: Date;
  residence: string | null;
  profileImage: string | null;
  activityStatus: string;
  interestedRegions: string[] | null;
  desiredJob: string | null;
  skills: string | null;
  accountStatus: string;
  marketingConsent: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  specialHistory: string | null;
  managementRisk: string | null;
}

function calculateAge(birthDate: Date): number {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

function accountStatusBadge(status: string) {
  switch (status) {
    case AccountStatus.ACTIVE:
      return <Badge variant="success">정상</Badge>;
    case AccountStatus.INACTIVE:
      return <Badge variant="destructive">비활성</Badge>;
    case AccountStatus.WITHDRAWN:
      return <Badge variant="secondary">탈퇴</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

interface UserTableProps {
  data?: UserRow[];
  isLoading?: boolean;
}

export function UserTable({ data, isLoading }: UserTableProps) {
  const columns: ColumnDef<UserRow>[] = [
    {
      header: '이름',
      id: 'name',
      cell: ({ row }) => (
        <Link
          href={`/users/${row.original.id}`}
          className="text-primary-600 font-medium hover:underline"
        >
          {row.original.name}
        </Link>
      ),
    },
    {
      header: '성별',
      id: 'gender',
      cell: ({ row }) => (row.original.gender === Gender.MALE ? '남' : '여'),
    },
    {
      header: '나이',
      id: 'age',
      cell: ({ row }) => `${calculateAge(row.original.birthDate)}세`,
    },
    {
      header: '연락처',
      accessorKey: 'phone',
    },
    {
      header: '이메일',
      accessorKey: 'email',
    },
    {
      header: '거주지',
      id: 'residence',
      cell: ({ row }) => row.original.residence || '-',
    },
    {
      header: '관심지역',
      id: 'interestedRegions',
      cell: ({ row }) => (row.original.interestedRegions ?? []).join(', ') || '-',
    },
    {
      header: '희망직무',
      id: 'desiredJob',
      cell: ({ row }) => row.original.desiredJob || '-',
    },
    {
      header: '특정이력',
      id: 'specialHistory',
      cell: ({ row }) => row.original.specialHistory || '-',
    },
    {
      header: '관리리스크',
      id: 'managementRisk',
      cell: ({ row }) => row.original.managementRisk || '-',
    },
    {
      header: '가입일시',
      id: 'createdAt',
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-xs">{formatDateTime(row.original.createdAt)}</span>
      ),
    },
    {
      header: '최근접속',
      id: 'lastLoginAt',
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-xs">
          {row.original.lastLoginAt ? formatDateTime(row.original.lastLoginAt) : '-'}
        </span>
      ),
    },
    {
      header: '계정상태',
      id: 'accountStatus',
      cell: ({ row }) => accountStatusBadge(row.original.accountStatus),
    },
    {
      header: '마케팅',
      id: 'marketingConsent',
      cell: ({ row }) => (row.original.marketingConsent ? '동의' : '미동의'),
    },
  ];

  return <DataTable columns={columns} data={data} isLoading={isLoading} />;
}
