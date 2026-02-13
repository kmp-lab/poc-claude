'use client';

import { Skeleton, EmptyState } from '@beeoutbounder/ui';
import { AnnouncementCard } from './announcement-card';

interface AnnouncementItem {
  id: string;
  name: string;
  jobType: string;
  recruitStatus: string;
  recruitEndDate: string;
  thumbnailUrl: string | null;
  regionSido: string;
  benefits: string[];
  dday: string;
}

interface AnnouncementListProps {
  items?: AnnouncementItem[];
  isLoading?: boolean;
}

export function AnnouncementList({ items, isLoading }: AnnouncementListProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-lg border">
            <Skeleton className="aspect-[16/9] w-full" />
            <div className="space-y-2 p-4">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <div className="flex gap-1">
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-5 w-16" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <EmptyState
        message="등록된 공고가 없습니다."
        description="새로운 공고가 등록되면 이곳에 표시됩니다."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <AnnouncementCard key={item.id} {...item} />
      ))}
    </div>
  );
}
