'use client';

import { Badge } from '@beeoutbounder/ui';
import { Gender, formatDate, formatDateTime } from '@beeoutbounder/shared';

interface ProfileData {
  name: string;
  email: string;
  phone: string;
  birthDate: string;
  gender: string;
  residence: string | null;
  profileImage: string | null;
  activityStatus: string;
  interestedRegions: string[] | null;
  desiredJob: string | null;
  skills: string | null;
  authProvider: string;
  marketingConsent: boolean;
  createdAt: string;
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex border-b py-2 last:border-b-0">
      <dt className="w-28 shrink-0 text-sm font-medium text-gray-500">{label}</dt>
      <dd className="text-sm text-gray-900">{value}</dd>
    </div>
  );
}

function calculateAge(birthDate: string): number {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

interface ProfileSectionProps {
  data: ProfileData;
}

export function ProfileSection({ data }: ProfileSectionProps) {
  return (
    <div className="space-y-6">
      {/* Profile Info */}
      <section>
        <h2 className="mb-3 text-lg font-semibold">프로필 정보</h2>
        <div className="flex items-start gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-200">
            {data.profileImage ? (
              <img src={data.profileImage} alt={data.name} className="h-full w-full object-cover" />
            ) : (
              <span className="text-xl text-gray-400">{data.name[0]}</span>
            )}
          </div>
          <dl className="flex-1">
            <InfoRow label="이름" value={data.name} />
            <InfoRow label="이메일" value={data.email} />
            <InfoRow label="연락처" value={data.phone} />
            <InfoRow label="성별" value={data.gender === Gender.MALE ? '남성' : '여성'} />
            <InfoRow label="나이" value={`${calculateAge(data.birthDate)}세`} />
            <InfoRow label="거주지" value={data.residence || '-'} />
            <InfoRow label="활동 상태" value={data.activityStatus} />
          </dl>
        </div>
      </section>

      {/* Job & Skills */}
      <section>
        <h2 className="mb-3 text-lg font-semibold">직무 및 역량</h2>
        <dl>
          <InfoRow label="관심 지역" value={(data.interestedRegions ?? []).join(', ') || '-'} />
          <InfoRow label="희망 직무" value={data.desiredJob || '-'} />
          <InfoRow label="보유 역량" value={data.skills || '-'} />
        </dl>
      </section>

      {/* Account Info */}
      <section>
        <h2 className="mb-3 text-lg font-semibold">계정 정보</h2>
        <dl>
          <InfoRow label="가입일시" value={formatDateTime(data.createdAt)} />
          <InfoRow
            label="마케팅 동의"
            value={
              <Badge variant={data.marketingConsent ? 'success' : 'secondary'}>
                {data.marketingConsent ? '동의' : '미동의'}
              </Badge>
            }
          />
        </dl>
        <p className="mt-3 text-xs text-gray-400">탈퇴를 원하시는 경우 관리자에게 문의해주세요.</p>
      </section>
    </div>
  );
}
