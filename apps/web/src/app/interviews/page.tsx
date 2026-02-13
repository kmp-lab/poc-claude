'use client';

import { Skeleton, EmptyState, ErrorMessage } from '@beeoutbounder/ui';
import { InterviewCard } from '@/components/interviews/interview-card';
import { trpc } from '@/lib/trpc';

export default function InterviewsPage() {
  const { data, isLoading, error } = trpc.interview.list.useQuery({
    page: 1,
    limit: 50,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">인터뷰</h1>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-lg border">
              <Skeleton className="h-48 w-full" />
              <div className="space-y-2 p-4">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorMessage message="인터뷰 목록을 불러올 수 없습니다." />
      ) : !data?.items.length ? (
        <EmptyState message="등록된 인터뷰가 없습니다." />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data.items.map((interview: any) => (
            <InterviewCard key={interview.id} interview={interview} />
          ))}
        </div>
      )}
    </div>
  );
}
