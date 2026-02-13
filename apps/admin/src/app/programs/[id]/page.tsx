'use client';

import { useRouter, useParams } from 'next/navigation';
import { Skeleton } from '@beeoutbounder/ui';
import { PageTitle } from '@/components/shared/page-title';
import { ProgramForm } from '@/components/programs/program-form';
import { ParticipantList } from '@/components/programs/participant-list';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

function formatDateStr(date: Date | string) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function ProgramDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const { data, isLoading } = trpc.program.findById.useQuery({ id });

  const updateMutation = trpc.program.update.useMutation({
    onSuccess: () => {
      toast.success('수정되었습니다.');
      router.push('/programs');
    },
    onError: (error: unknown) => {
      toast.error((error as any).message);
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!data) {
    return <p className="text-gray-500">프로그램을 찾을 수 없습니다.</p>;
  }

  return (
    <div className="space-y-10">
      {/* 프로그램 수정 폼 */}
      <section>
        <PageTitle>프로그램 관리</PageTitle>
        <ProgramForm
          mode="edit"
          defaultValues={{
            name: data.name,
            host: data.host,
            organizer: data.organizer,
            activityStartDate: formatDateStr(data.activityStartDate),
            activityEndDate: formatDateStr(data.activityEndDate),
            regionSido: data.regionSido,
            regionSigungu: data.regionSigungu ?? undefined,
            benefits: data.benefits ?? undefined,
          }}
          onSubmit={(formData) => updateMutation.mutate({ id, data: formData })}
          isPending={updateMutation.isPending}
        />
      </section>

      {/* 공고 목록 */}
      <section>
        <h2 className="mb-4 text-lg font-semibold">공고 목록</h2>
        {data.announcements.length === 0 ? (
          <p className="text-sm text-gray-500">등록된 공고가 없습니다.</p>
        ) : (
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                    공고명
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                    직무
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                    모집상태
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                    모집인원
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.announcements.map((a: any) => (
                  <tr key={a.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium">{a.name}</td>
                    <td className="px-4 py-3 text-sm">{a.jobType}</td>
                    <td className="px-4 py-3 text-sm">{a.recruitStatus}</td>
                    <td className="px-4 py-3 text-sm">{a.recruitCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 참가자 목록 */}
      <section>
        <ParticipantList programId={id} programStatus={data.status} />
      </section>
    </div>
  );
}
