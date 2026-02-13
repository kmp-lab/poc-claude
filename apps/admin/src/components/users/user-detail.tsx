'use client';

import { Badge, Select, Skeleton } from '@beeoutbounder/ui';
import {
  Gender,
  AccountStatus,
  ApplicationStatus,
  ParticipationStatus,
  TagType,
  formatDate,
  formatDateTime,
} from '@beeoutbounder/shared';
import { AccountStatusButton } from './account-status-button';
import { UserNoteForm } from './user-note-form';
import { UserNoteList } from './user-note-list';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

// Placeholder tag options - [비커넥트랩] 정의 필요
const SPECIAL_HISTORY_OPTIONS = [
  { value: '', label: '없음' },
  { value: 'PLACEHOLDER_1', label: '특정이력 1 (placeholder)' },
  { value: 'PLACEHOLDER_2', label: '특정이력 2 (placeholder)' },
];

const MANAGEMENT_RISK_OPTIONS = [
  { value: '', label: '없음' },
  { value: 'PLACEHOLDER_1', label: '관리리스크 1 (placeholder)' },
  { value: 'PLACEHOLDER_2', label: '관리리스크 2 (placeholder)' },
];

function calculateAge(birthDate: string | Date): number {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

function applicationStatusLabel(status: string) {
  switch (status) {
    case ApplicationStatus.SUBMITTED:
      return '지원완료';
    case ApplicationStatus.FIRST_PASS:
      return '1차합격';
    case ApplicationStatus.FINAL_PASS:
      return '최종합격';
    case ApplicationStatus.REJECTED:
      return '불합격';
    default:
      return status;
  }
}

function participationStatusLabel(status: string) {
  switch (status) {
    case ParticipationStatus.UPCOMING:
      return '활동예정';
    case ParticipationStatus.ACTIVE:
      return '활동중';
    case ParticipationStatus.ENDED:
      return '활동기간종료';
    case ParticipationStatus.COMPLETED:
      return '수료';
    case ParticipationStatus.DROPPED:
      return '중도이탈';
    default:
      return status;
  }
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex py-2">
      <dt className="w-28 shrink-0 text-sm font-medium text-gray-500">{label}</dt>
      <dd className="text-sm text-gray-900">{value}</dd>
    </div>
  );
}

interface UserDetailProps {
  userId: string;
}

export function UserDetail({ userId }: UserDetailProps) {
  const { data, isLoading } = trpc.user.findById.useQuery({ id: userId });
  const utils = trpc.useUtils();

  const updateTagMutation = trpc.user.updateTags.useMutation({
    onSuccess: () => {
      utils.user.findById.invalidate({ id: userId });
      toast.success('태그가 업데이트되었습니다.');
    },
    onError: (error: unknown) => {
      toast.error((error as any).message);
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!data) return null;

  const handleTagChange = (tagType: string, tagValue: string) => {
    updateTagMutation.mutate({
      userId,
      tagType: tagType as any,
      tagValue: tagValue || undefined,
    });
  };

  return (
    <div className="space-y-8">
      {/* Profile Section */}
      <section>
        <h2 className="mb-4 border-b pb-2 text-lg font-semibold">프로필 정보</h2>
        <div className="flex gap-6">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-200">
            {data.profileImage ? (
              <img src={data.profileImage} alt={data.name} className="h-full w-full object-cover" />
            ) : (
              <span className="text-2xl text-gray-400">{data.name[0]}</span>
            )}
          </div>
          <dl className="flex-1">
            <InfoRow label="이름" value={data.name} />
            <InfoRow label="이메일" value={data.email} />
            <InfoRow label="연락처" value={data.phone} />
            <InfoRow label="성별" value={data.gender === Gender.MALE ? '남성' : '여성'} />
            <InfoRow
              label="나이"
              value={`${calculateAge(data.birthDate)}세 (${formatDate(data.birthDate)})`}
            />
            <InfoRow label="거주지" value={data.residence || '-'} />
            <InfoRow label="활동상태" value={data.activityStatus} />
          </dl>
        </div>
      </section>

      {/* Job & Skills */}
      <section>
        <h2 className="mb-4 border-b pb-2 text-lg font-semibold">직무 및 역량</h2>
        <dl>
          <InfoRow label="관심 지역" value={(data.interestedRegions ?? []).join(', ') || '-'} />
          <InfoRow label="희망 직무" value={data.desiredJob || '-'} />
          <InfoRow label="보유 역량" value={data.skills || '-'} />
        </dl>
      </section>

      {/* Account Info */}
      <section>
        <h2 className="mb-4 border-b pb-2 text-lg font-semibold">계정 정보</h2>
        <dl>
          <InfoRow label="가입일시" value={formatDateTime(data.createdAt)} />
          <InfoRow
            label="최근 로그인"
            value={data.lastLoginAt ? formatDateTime(data.lastLoginAt) : '-'}
          />
          <InfoRow
            label="계정상태"
            value={
              <div className="flex items-center gap-2">
                <Badge
                  variant={data.accountStatus === AccountStatus.ACTIVE ? 'success' : 'destructive'}
                >
                  {data.accountStatus === AccountStatus.ACTIVE ? '정상' : '비활성'}
                </Badge>
                <AccountStatusButton userId={userId} currentStatus={data.accountStatus} />
              </div>
            }
          />
          <InfoRow label="마케팅 동의" value={data.marketingConsent ? '동의' : '미동의'} />
        </dl>
      </section>

      {/* Application History */}
      <section>
        <h2 className="mb-4 border-b pb-2 text-lg font-semibold">공고 지원 이력</h2>
        {data.applications.length === 0 ? (
          <p className="text-sm text-gray-500">지원 이력이 없습니다.</p>
        ) : (
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">공고명</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">직무</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                    활동지역
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                    지원일자
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                    지원상태
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.applications.map((app: any) => (
                  <tr key={app.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 text-sm">{app.announcementName}</td>
                    <td className="px-4 py-2 text-sm">{app.jobType}</td>
                    <td className="px-4 py-2 text-sm">{app.regionSido}</td>
                    <td className="px-4 py-2 text-sm text-xs">{formatDate(app.createdAt)}</td>
                    <td className="px-4 py-2 text-sm">
                      <Badge
                        variant={
                          app.status === ApplicationStatus.FINAL_PASS
                            ? 'success'
                            : app.status === ApplicationStatus.REJECTED
                              ? 'destructive'
                              : 'secondary'
                        }
                      >
                        {applicationStatusLabel(app.status)}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Participation History */}
      <section>
        <h2 className="mb-4 border-b pb-2 text-lg font-semibold">참여 활동</h2>
        {data.participations.length === 0 ? (
          <p className="text-sm text-gray-500">참여 활동이 없습니다.</p>
        ) : (
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                    프로그램명
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                    활동지역
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                    활동기간
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                    참여상태
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.participations.map((p: any) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 text-sm">{p.programName}</td>
                    <td className="px-4 py-2 text-sm">{p.regionSido}</td>
                    <td className="px-4 py-2 text-sm text-xs">
                      {p.activityStartDate && p.activityEndDate
                        ? `${formatDate(p.activityStartDate)} ~ ${formatDate(p.activityEndDate)}`
                        : '-'}
                    </td>
                    <td className="px-4 py-2 text-sm">
                      <Badge
                        variant={
                          p.status === ParticipationStatus.COMPLETED
                            ? 'success'
                            : p.status === ParticipationStatus.DROPPED
                              ? 'destructive'
                              : 'secondary'
                        }
                      >
                        {participationStatusLabel(p.status)}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Tags */}
      <section>
        <h2 className="mb-4 border-b pb-2 text-lg font-semibold">태그 관리</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Select
            label="특정 이력"
            options={SPECIAL_HISTORY_OPTIONS}
            value={data.specialHistory || ''}
            onChange={(e) => handleTagChange(TagType.SPECIAL_HISTORY, e.target.value)}
          />
          <Select
            label="관리 리스크"
            options={MANAGEMENT_RISK_OPTIONS}
            value={data.managementRisk || ''}
            onChange={(e) => handleTagChange(TagType.MANAGEMENT_RISK, e.target.value)}
          />
        </div>
      </section>

      {/* Notes */}
      <section>
        <h2 className="mb-4 border-b pb-2 text-lg font-semibold">메모</h2>
        <UserNoteForm userId={userId} />
        <div className="mt-4">
          <h3 className="mb-2 text-sm font-medium text-gray-700">메모 이력</h3>
          <UserNoteList userId={userId} notes={data.notes as any} />
        </div>
      </section>
    </div>
  );
}
