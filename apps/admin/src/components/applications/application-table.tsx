'use client';

import Link from 'next/link';
import { Badge } from '@beeoutbounder/ui';
import { formatDate, formatDateTime } from '@beeoutbounder/shared';
import { DataTable, type ColumnDef } from '@/components/shared/data-table';

interface ApplicationItem {
  id: string;
  announcementName?: string;
  programName?: string;
  userName?: string;
  userGender?: string;
  userBirthDate?: string;
  userPhone?: string;
  userEmail?: string;
  status: string;
  referralSource?: string | null;
  createdAt: string;
}

function statusBadge(status: string) {
  switch (status) {
    case 'SUBMITTED':
      return <Badge variant="secondary">지원완료</Badge>;
    case 'FIRST_PASS':
      return <Badge variant="default">1차합격</Badge>;
    case 'FINAL_PASS':
      return <Badge variant="success">최종합격</Badge>;
    case 'REJECTED':
      return <Badge variant="destructive">불합격</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

const columns: ColumnDef<ApplicationItem>[] = [
  {
    header: '공고명',
    id: 'announcementName',
    cell: ({ row }) => (
      <Link
        href={`/applications/${row.original.id}`}
        className="text-primary-600 font-medium hover:underline"
      >
        {row.original.announcementName ?? '-'}
      </Link>
    ),
  },
  {
    header: '프로그램명',
    accessorKey: 'programName',
  },
  {
    header: '이름',
    accessorKey: 'userName',
  },
  {
    header: '성별',
    id: 'userGender',
    cell: ({ row }) =>
      row.original.userGender === 'MALE'
        ? '남성'
        : row.original.userGender === 'FEMALE'
          ? '여성'
          : '-',
  },
  {
    header: '생년월일',
    id: 'userBirthDate',
    cell: ({ row }) => (row.original.userBirthDate ? formatDate(row.original.userBirthDate) : '-'),
  },
  {
    header: '상태',
    id: 'status',
    cell: ({ row }) => statusBadge(row.original.status),
  },
  {
    header: '지원일',
    id: 'createdAt',
    cell: ({ row }) => formatDateTime(row.original.createdAt),
  },
];

interface ApplicationTableProps {
  data?: ApplicationItem[];
  isLoading?: boolean;
}

export function ApplicationTable({ data, isLoading }: ApplicationTableProps) {
  return <DataTable columns={columns} data={data} isLoading={isLoading} />;
}
