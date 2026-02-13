'use client';

import { use } from 'react';
import Link from 'next/link';
import { Button } from '@beeoutbounder/ui';
import { trpc } from '@/lib/trpc';

interface CompletePageProps {
  params: Promise<{ id: string }>;
}

export default function ApplyCompletePage({ params }: CompletePageProps) {
  const { id: announcementId } = use(params);

  const { data: announcement } = trpc.announcement.detail.useQuery({
    id: announcementId,
  });

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <div className="mb-8">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <svg
            className="h-8 w-8 text-green-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="mb-2 text-2xl font-bold">지원이 완료되었습니다</h1>
        {announcement && <p className="text-gray-500">{announcement.name}</p>}
      </div>

      <p className="mb-8 text-gray-600">지원해주셔서 감사합니다. 결과는 별도로 안내드리겠습니다.</p>

      <div className="flex flex-col gap-3">
        <Link href="/mypage">
          <Button className="w-full">마이페이지에서 확인하기</Button>
        </Link>
        <Link href="/announcements">
          <Button variant="outline" className="w-full">
            다른 공고 보기
          </Button>
        </Link>
      </div>
    </div>
  );
}
