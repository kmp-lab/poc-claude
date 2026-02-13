'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  createApplicationSchema,
  type CreateApplicationInput,
  REFERRAL_SOURCE_OPTIONS,
} from '@beeoutbounder/shared';
import { Button, Input, Select, Skeleton } from '@beeoutbounder/ui';
import { toast } from '@beeoutbounder/ui';
import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useAuth } from '@/hooks/use-auth';
import { trpc } from '@/lib/trpc';

interface ApplyPageProps {
  params: Promise<{ id: string }>;
}

const referralOptions = [
  { value: '', label: '선택해주세요' },
  ...REFERRAL_SOURCE_OPTIONS.map((opt) => ({ value: opt, label: opt })),
];

export default function ApplyPage({ params }: ApplyPageProps) {
  const { id: announcementId } = use(params);
  const router = useRouter();
  const { isLoading: guardLoading } = useAuthGuard();
  const { user } = useAuth();

  const { data: announcement, isLoading: announcementLoading } = trpc.announcement.detail.useQuery({
    id: announcementId,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateApplicationInput>({
    resolver: zodResolver(createApplicationSchema),
    defaultValues: {
      announcementId,
      attachment1Url: '',
      attachment2Url: '',
      referralSource: '',
    },
  });

  const createMutation = trpc.application.create.useMutation({
    onSuccess: () => {
      router.push(`/announcements/${announcementId}/apply/complete`);
    },
    onError: (error: unknown) => {
      toast((error as Error).message);
    },
  });

  const onSubmit = (data: CreateApplicationInput) => {
    createMutation.mutate(data);
  };

  if (guardLoading || announcementLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 px-4 py-8">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!announcement) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8 text-center">
        <p className="text-gray-500">공고를 찾을 수 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold">지원하기</h1>
      <p className="mb-8 text-gray-500">{announcement.name}</p>

      {/* Applicant info (read-only) */}
      {user && (
        <div className="mb-8 rounded-lg bg-gray-50 p-6">
          <h2 className="mb-4 text-lg font-semibold">지원자 정보</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">이름</span>
              <p className="font-medium">{user.name}</p>
            </div>
            <div>
              <span className="text-gray-500">이메일</span>
              <p className="font-medium">{user.email}</p>
            </div>
            <div>
              <span className="text-gray-500">연락처</span>
              <p className="font-medium">{user.phone}</p>
            </div>
            <div>
              <span className="text-gray-500">성별</span>
              <p className="font-medium">{user.gender === 'MALE' ? '남성' : '여성'}</p>
            </div>
          </div>
        </div>
      )}

      {/* Application form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <input type="hidden" {...register('announcementId')} />

        <div>
          <Input
            label="지원서 파일 URL *"
            placeholder="지원서 파일 URL을 입력해주세요"
            {...register('attachment1Url')}
            error={errors.attachment1Url?.message}
          />
          <p className="mt-1 text-xs text-gray-400">
            Google Drive, Dropbox 등의 공유 링크를 입력해주세요.
          </p>
        </div>

        <div>
          <Input
            label="추가 첨부파일 URL (선택)"
            placeholder="추가 첨부파일이 있다면 URL을 입력해주세요"
            {...register('attachment2Url')}
            error={errors.attachment2Url?.message}
          />
        </div>

        <div>
          <Select
            label="인지 경로 (선택)"
            options={referralOptions}
            {...register('referralSource')}
          />
        </div>

        <div className="flex gap-3 pt-4">
          <Button type="button" variant="outline" className="flex-1" onClick={() => router.back()}>
            취소
          </Button>
          <Button type="submit" className="flex-1" disabled={createMutation.isPending}>
            {createMutation.isPending ? '지원 중...' : '지원하기'}
          </Button>
        </div>
      </form>
    </div>
  );
}
