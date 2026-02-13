'use client';

import Link from 'next/link';
import { Button, Skeleton } from '@beeoutbounder/ui';
import { useAuthGuard } from '@/hooks/use-auth-guard';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';
import { ProfileSection } from '@/components/mypage/profile-section';
import { ApplicationHistory } from '@/components/mypage/application-history';
import { ParticipationHistory } from '@/components/mypage/participation-history';

export default function MyPage() {
  const { isLoading: authLoading } = useAuthGuard();
  const { data: user, isLoading: userLoading } = trpc.user.me.useQuery(undefined, {
    enabled: !authLoading,
  });
  const utils = trpc.useUtils();

  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      utils.auth.me.invalidate();
      toast.success('로그아웃되었습니다.');
      window.location.href = '/';
    },
  });

  if (authLoading || userLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">마이페이지</h1>
        <div className="flex gap-2">
          <Link href="/mypage/edit">
            <Button variant="outline" size="sm">
              정보 수정
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
          >
            로그아웃
          </Button>
        </div>
      </div>

      <div className="space-y-8">
        <ProfileSection data={user} />

        <section>
          <h2 className="mb-3 text-lg font-semibold">공고 지원 이력</h2>
          <ApplicationHistory />
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold">참여 활동</h2>
          <ParticipationHistory />
        </section>
      </div>
    </div>
  );
}
