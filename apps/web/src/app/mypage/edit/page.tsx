'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Input, Textarea, Skeleton } from '@beeoutbounder/ui';
import { useAuthGuard } from '@/hooks/use-auth-guard';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

export default function EditProfilePage() {
  const router = useRouter();
  const { isLoading: authLoading } = useAuthGuard();
  const { data: user, isLoading: userLoading } = trpc.user.me.useQuery(undefined, {
    enabled: !authLoading,
  });
  const utils = trpc.useUtils();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    residence: '',
    profileImage: '',
    interestedRegions: '',
    desiredJob: '',
    skills: '',
    marketingConsent: false,
  });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name,
        phone: user.phone,
        residence: user.residence || '',
        profileImage: user.profileImage || '',
        interestedRegions: (user.interestedRegions ?? []).join(', '),
        desiredJob: user.desiredJob || '',
        skills: user.skills || '',
        marketingConsent: user.marketingConsent,
      });
    }
  }, [user]);

  const updateMutation = trpc.user.updateMe.useMutation({
    onSuccess: () => {
      utils.user.me.invalidate();
      utils.auth.me.invalidate();
      toast.success('정보가 수정되었습니다.');
      router.push('/mypage');
    },
    onError: (error: unknown) => {
      toast.error((error as Error).message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('이름을 입력해주세요.');
      return;
    }

    const regions = form.interestedRegions
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean);

    updateMutation.mutate({
      name: form.name,
      phone: form.phone,
      residence: form.residence || undefined,
      profileImage: form.profileImage || undefined,
      interestedRegions: regions.length > 0 ? regions : undefined,
      desiredJob: form.desiredJob || undefined,
      skills: form.skills || undefined,
      marketingConsent: form.marketingConsent,
    });
  };

  if (authLoading || userLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 px-4 py-8">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">내 정보 수정</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profile */}
        <section>
          <h2 className="mb-4 border-b pb-2 text-lg font-semibold">프로필</h2>
          <div className="space-y-4">
            <Input
              label="프로필 이미지 URL"
              value={form.profileImage}
              onChange={(e) => setForm((p) => ({ ...p, profileImage: e.target.value }))}
              placeholder="이미지 URL"
            />
            <Input
              label="이름"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              required
            />
            <Input
              label="연락처"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            />
            <Input
              label="거주지"
              value={form.residence}
              onChange={(e) => setForm((p) => ({ ...p, residence: e.target.value }))}
            />
          </div>
        </section>

        {/* Job & Skills */}
        <section>
          <h2 className="mb-4 border-b pb-2 text-lg font-semibold">직무 및 역량</h2>
          <div className="space-y-4">
            <Input
              label="관심 지역 (쉼표로 구분)"
              value={form.interestedRegions}
              onChange={(e) => setForm((p) => ({ ...p, interestedRegions: e.target.value }))}
              placeholder="예: 베트남, 일본, 태국"
            />
            <Input
              label="희망 직무"
              value={form.desiredJob}
              onChange={(e) => setForm((p) => ({ ...p, desiredJob: e.target.value }))}
            />
            <Textarea
              label="보유 역량"
              value={form.skills}
              onChange={(e) => setForm((p) => ({ ...p, skills: e.target.value }))}
              rows={3}
            />
          </div>
        </section>

        {/* Marketing Consent */}
        <section>
          <h2 className="mb-4 border-b pb-2 text-lg font-semibold">마케팅 동의</h2>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={form.marketingConsent}
              onChange={(e) => setForm((p) => ({ ...p, marketingConsent: e.target.checked }))}
              className="text-primary-600 focus:ring-primary-500 h-4 w-4 rounded border-gray-300"
            />
            <span className="text-sm">마케팅 이용 동의</span>
          </label>
        </section>

        <div className="flex justify-end gap-3 border-t pt-4">
          <Button type="button" variant="outline" onClick={() => router.push('/mypage')}>
            취소
          </Button>
          <Button type="submit" disabled={updateMutation.isPending}>
            {updateMutation.isPending ? '저장 중...' : '저장'}
          </Button>
        </div>
      </form>
    </div>
  );
}
