'use client';

import { Badge, Skeleton } from '@beeoutbounder/ui';
import type { ApplicationStatus } from '@beeoutbounder/shared';
import { formatDate, formatDateTime, formatPhoneNumber } from '@beeoutbounder/shared';
import { StatusChangeButton } from './status-change-button';
import { EvaluationForm } from './evaluation-form';
import { EvaluationHistory } from './evaluation-history';
import { trpc } from '@/lib/trpc';
import { toast } from '@beeoutbounder/ui';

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

function InfoRow({ label, value }: { label: string; value: string | React.ReactNode }) {
  return (
    <div className="flex border-b py-2 last:border-b-0">
      <dt className="w-32 shrink-0 text-sm font-medium text-gray-500">{label}</dt>
      <dd className="text-sm text-gray-900">{value}</dd>
    </div>
  );
}

interface ApplicationDetailData {
  id: string;
  announcementId: string;
  announcementName?: string;
  programName?: string;
  userId: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string;
    gender: string;
    birthDate: string;
    residence: string | null;
  } | null;
  status: string;
  attachment1Url: string | null;
  attachment2Url: string | null;
  referralSource: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ApplicationDetailProps {
  data?: ApplicationDetailData;
  isLoading?: boolean;
}

export function ApplicationDetail({ data, isLoading }: ApplicationDetailProps) {
  const utils = trpc.useUtils();

  const changeStatusMutation = trpc.application.changeStatus.useMutation({
    onSuccess: () => {
      toast('상태가 변경되었습니다.');
      utils.application.findById.invalidate({ id: data!.id });
    },
    onError: (error: unknown) => {
      toast((error as any).message);
    },
  });

  const evaluateMutation = trpc.application.evaluate.useMutation({
    onSuccess: () => {
      toast('평가가 등록되었습니다.');
      utils.application.listEvaluations.invalidate({ id: data!.id });
    },
    onError: (error: unknown) => {
      toast((error as any).message);
    },
  });

  const deleteEvaluationMutation = trpc.application.deleteEvaluation.useMutation({
    onSuccess: () => {
      toast('평가가 삭제되었습니다.');
      utils.application.listEvaluations.invalidate({ id: data!.id });
    },
    onError: (error: unknown) => {
      toast((error as any).message);
    },
  });

  const { data: evaluations, isLoading: evaluationsLoading } =
    trpc.application.listEvaluations.useQuery({ id: data?.id ?? '' }, { enabled: !!data?.id });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-8">
      {/* Header with status */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">{data.announcementName ?? '공고'}</h2>
          {data.programName && <p className="text-sm text-gray-500">{data.programName}</p>}
        </div>
        {statusBadge(data.status)}
      </div>

      {/* Applicant info */}
      {data.user && (
        <div className="rounded-lg bg-gray-50 p-6">
          <h3 className="mb-3 text-lg font-semibold">지원자 정보</h3>
          <dl>
            <InfoRow label="이름" value={data.user.name} />
            <InfoRow label="이메일" value={data.user.email} />
            <InfoRow label="연락처" value={formatPhoneNumber(data.user.phone)} />
            <InfoRow label="성별" value={data.user.gender === 'MALE' ? '남성' : '여성'} />
            <InfoRow label="생년월일" value={formatDate(data.user.birthDate)} />
            {data.user.residence && <InfoRow label="거주지" value={data.user.residence} />}
          </dl>
        </div>
      )}

      {/* Application info */}
      <div className="rounded-lg bg-gray-50 p-6">
        <h3 className="mb-3 text-lg font-semibold">지원 정보</h3>
        <dl>
          <InfoRow label="지원일" value={formatDateTime(data.createdAt)} />
          {data.referralSource && <InfoRow label="인지경로" value={data.referralSource} />}
          <InfoRow
            label="지원서1"
            value={
              data.attachment1Url ? (
                <a
                  href={data.attachment1Url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-600 hover:underline"
                >
                  첨부파일 보기
                </a>
              ) : (
                '-'
              )
            }
          />
          {data.attachment2Url && (
            <InfoRow
              label="지원서2"
              value={
                <a
                  href={data.attachment2Url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-600 hover:underline"
                >
                  첨부파일 보기
                </a>
              }
            />
          )}
        </dl>
      </div>

      {/* Status change */}
      <div className="rounded-lg border p-6">
        <h3 className="mb-3 text-lg font-semibold">상태 관리</h3>
        <div className="mb-4 flex items-center gap-3">
          <span className="text-sm text-gray-500">현재 상태:</span>
          {statusBadge(data.status)}
        </div>
        <StatusChangeButton
          currentStatus={data.status as ApplicationStatus}
          onChangeStatus={(newStatus) => {
            changeStatusMutation.mutate({
              id: data.id,
              newStatus,
            });
          }}
          isPending={changeStatusMutation.isPending}
        />
      </div>

      {/* Evaluation */}
      <div className="space-y-6 rounded-lg border p-6">
        <EvaluationForm
          applicationId={data.id}
          onSubmit={(evalData) => {
            evaluateMutation.mutate(evalData);
          }}
          isPending={evaluateMutation.isPending}
        />

        <hr />

        <EvaluationHistory
          evaluations={evaluations}
          isLoading={evaluationsLoading}
          onDelete={(evaluationId) => {
            deleteEvaluationMutation.mutate({
              id: data.id,
              evaluationId,
            });
          }}
          isDeleting={deleteEvaluationMutation.isPending}
        />
      </div>
    </div>
  );
}
