'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Input, Select, Textarea } from '@beeoutbounder/ui';
import { PublishStatus, RecruitStatus } from '@beeoutbounder/shared';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

interface AnnouncementFormData {
  programId: string;
  name: string;
  jobType: string;
  recruitCount: number;
  publishStatus: string;
  recruitStatus: string;
  recruitStartDate: string;
  recruitEndDate: string;
  thumbnailUrl: string;
  detailContent: string;
  scheduleResult: string;
  scheduleTraining: string;
  scheduleOnsite: string;
}

interface AnnouncementFormProps {
  mode: 'create' | 'edit';
  announcementId?: string;
  initialData?: Partial<AnnouncementFormData>;
}

const PUBLISH_STATUS_OPTIONS = [
  { value: PublishStatus.UNPUBLISHED, label: '게시하지 않음' },
  { value: PublishStatus.PUBLISHED, label: '게시' },
];

const RECRUIT_STATUS_OPTIONS = [
  { value: RecruitStatus.UPCOMING, label: '모집예정' },
  { value: RecruitStatus.RECRUITING, label: '모집중' },
  { value: RecruitStatus.CLOSED, label: '모집종료' },
];

const defaultFormData: AnnouncementFormData = {
  programId: '',
  name: '',
  jobType: '',
  recruitCount: 1,
  publishStatus: PublishStatus.UNPUBLISHED,
  recruitStatus: RecruitStatus.UPCOMING,
  recruitStartDate: '',
  recruitEndDate: '',
  thumbnailUrl: '',
  detailContent: '',
  scheduleResult: '',
  scheduleTraining: '',
  scheduleOnsite: '',
};

function formatDateForInput(date: Date | string | undefined): string {
  if (!date) return '';
  const d = new Date(date);
  return d.toISOString().split('T')[0];
}

export function AnnouncementForm({ mode, announcementId, initialData }: AnnouncementFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<AnnouncementFormData>({ ...defaultFormData, ...initialData });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch programs for dropdown
  const { data: programsData } = trpc.program.list.useQuery(
    { page: 1, limit: 100 },
    { staleTime: 1000 * 60 * 5 },
  );

  // Fetch existing data for edit mode
  const { data: existingData } = trpc.announcement.findById.useQuery(
    { id: announcementId! },
    { enabled: mode === 'edit' && !!announcementId },
  );

  useEffect(() => {
    if (existingData && mode === 'edit') {
      setForm({
        programId: existingData.programId,
        name: existingData.name,
        jobType: existingData.jobType,
        recruitCount: existingData.recruitCount,
        publishStatus: existingData.publishStatus,
        recruitStatus: existingData.recruitStatus,
        recruitStartDate: formatDateForInput(existingData.recruitStartDate),
        recruitEndDate: formatDateForInput(existingData.recruitEndDate),
        thumbnailUrl: existingData.thumbnailUrl || '',
        detailContent: existingData.detailContent || '',
        scheduleResult: existingData.scheduleResult || '',
        scheduleTraining: existingData.scheduleTraining || '',
        scheduleOnsite: existingData.scheduleOnsite || '',
      });
    }
  }, [existingData, mode]);

  const createMutation = trpc.announcement.create.useMutation({
    onSuccess: () => {
      toast.success('공고가 생성되었습니다.');
      router.push('/announcements');
    },
    onError: (error: unknown) => {
      toast.error((error as any).message);
    },
  });

  const updateMutation = trpc.announcement.update.useMutation({
    onSuccess: () => {
      toast.success('공고가 수정되었습니다.');
      router.push('/announcements');
    },
    onError: (error: unknown) => {
      toast.error((error as any).message);
    },
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.programId) newErrors.programId = '프로그램을 선택해주세요.';
    if (!form.name.trim()) newErrors.name = '공고명을 입력해주세요.';
    if (!form.jobType.trim()) newErrors.jobType = '직무 유형을 입력해주세요.';
    if (form.recruitCount < 1) newErrors.recruitCount = '모집 인원은 1 이상이어야 합니다.';
    if (!form.recruitStartDate) newErrors.recruitStartDate = '모집 시작일을 입력해주세요.';
    if (!form.recruitEndDate) newErrors.recruitEndDate = '모집 종료일을 입력해주세요.';
    if (
      form.recruitStartDate &&
      form.recruitEndDate &&
      form.recruitStartDate > form.recruitEndDate
    ) {
      newErrors.recruitEndDate = '모집 종료일은 시작일 이후여야 합니다.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      programId: form.programId,
      name: form.name,
      jobType: form.jobType,
      recruitCount: form.recruitCount,
      publishStatus: form.publishStatus as any,
      recruitStatus: form.recruitStatus as any,
      recruitStartDate: form.recruitStartDate,
      recruitEndDate: form.recruitEndDate,
      thumbnailUrl: form.thumbnailUrl || undefined,
      detailContent: form.detailContent || undefined,
      scheduleResult: form.scheduleResult || undefined,
      scheduleTraining: form.scheduleTraining || undefined,
      scheduleOnsite: form.scheduleOnsite || undefined,
    };

    if (mode === 'edit' && announcementId) {
      updateMutation.mutate({ id: announcementId, ...payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const updateField = <K extends keyof AnnouncementFormData>(
    key: K,
    value: AnnouncementFormData[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const programOptions = (programsData?.items ?? []).map((p: any) => ({
    value: p.id,
    label: p.name,
  }));

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* [1] 공고 모집 관리 */}
      <section>
        <h2 className="mb-4 border-b pb-2 text-lg font-semibold">공고 모집 관리</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Select
            label="게시 상태"
            options={PUBLISH_STATUS_OPTIONS}
            value={form.publishStatus}
            onChange={(e) => updateField('publishStatus', e.target.value)}
          />
          <Select
            label="모집 상태"
            options={RECRUIT_STATUS_OPTIONS}
            value={form.recruitStatus}
            onChange={(e) => updateField('recruitStatus', e.target.value)}
          />
          <Input
            label="모집 시작일"
            type="date"
            value={form.recruitStartDate}
            onChange={(e) => updateField('recruitStartDate', e.target.value)}
            error={errors.recruitStartDate}
          />
          <Input
            label="모집 종료일"
            type="date"
            value={form.recruitEndDate}
            onChange={(e) => updateField('recruitEndDate', e.target.value)}
            error={errors.recruitEndDate}
          />
        </div>
      </section>

      {/* [2] 공고 내용 */}
      <section>
        <h2 className="mb-4 border-b pb-2 text-lg font-semibold">공고 내용</h2>
        <div className="space-y-4">
          <Select
            label="프로그램"
            options={programOptions}
            value={form.programId}
            onChange={(e) => updateField('programId', e.target.value)}
            placeholder="프로그램 선택"
            error={errors.programId}
          />
          <Input
            label="공고명"
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
            error={errors.name}
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="직무 유형"
              value={form.jobType}
              onChange={(e) => updateField('jobType', e.target.value)}
              error={errors.jobType}
            />
            <Input
              label="모집 인원"
              type="number"
              min={1}
              value={String(form.recruitCount)}
              onChange={(e) => updateField('recruitCount', parseInt(e.target.value) || 1)}
              error={errors.recruitCount}
            />
          </div>
          <Input
            label="썸네일 이미지 URL"
            value={form.thumbnailUrl}
            onChange={(e) => updateField('thumbnailUrl', e.target.value)}
            placeholder="이미지 URL을 입력하세요"
          />
          <Textarea
            label="공고 상세 (HTML)"
            value={form.detailContent}
            onChange={(e) => updateField('detailContent', e.target.value)}
            rows={10}
            placeholder="공고 상세 내용을 입력하세요"
          />
        </div>
      </section>

      {/* [3] 이후 일정 정보 */}
      <section>
        <h2 className="mb-4 border-b pb-2 text-lg font-semibold">이후 일정 정보 (선택)</h2>
        <div className="space-y-4">
          <Input
            label="결과 발표"
            value={form.scheduleResult}
            onChange={(e) => updateField('scheduleResult', e.target.value)}
            placeholder="예: 2024년 3월 15일 이메일 개별 안내"
          />
          <Input
            label="사전 교육"
            value={form.scheduleTraining}
            onChange={(e) => updateField('scheduleTraining', e.target.value)}
            placeholder="예: 2024년 3월 20일~22일"
          />
          <Input
            label="현장 체류"
            value={form.scheduleOnsite}
            onChange={(e) => updateField('scheduleOnsite', e.target.value)}
            placeholder="예: 2024년 4월 1일~6월 30일"
          />
        </div>
      </section>

      <div className="flex justify-end gap-3 border-t pt-4">
        <Button type="button" variant="outline" onClick={() => router.push('/announcements')}>
          취소
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? '처리 중...' : mode === 'create' ? '공고 생성' : '공고 수정'}
        </Button>
      </div>
    </form>
  );
}
