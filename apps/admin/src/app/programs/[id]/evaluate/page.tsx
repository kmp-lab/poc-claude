'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Button, Badge, Skeleton } from '@beeoutbounder/ui';
import { PageTitle } from '@/components/shared/page-title';
import { EvaluationForm } from '@/components/programs/evaluation-form';
import { trpc } from '@/lib/trpc';

const PARTICIPATION_STATUS_BADGE: Record<string, { label: string; className: string }> = {
  UPCOMING: { label: '활동예정', className: 'bg-blue-100 text-blue-800' },
  ACTIVE: { label: '활동중', className: 'bg-green-100 text-green-800' },
  ENDED: { label: '활동기간종료', className: 'bg-yellow-100 text-yellow-800' },
  COMPLETED: { label: '수료', className: 'bg-purple-100 text-purple-800' },
  DROPPED: { label: '중도이탈', className: 'bg-red-100 text-red-800' },
};

export default function EvaluatePage() {
  const params = useParams<{ id: string }>();
  const programId = params.id;

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data: program, isLoading: programLoading } = trpc.program.findById.useQuery({
    id: programId,
  });
  const { data: participants, isLoading: participantsLoading } =
    trpc.program.listParticipants.useQuery({ programId });

  const selectedParticipant = participants?.find((p: any) => p.id === selectedId);

  if (programLoading || participantsLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!program) {
    return <p className="text-gray-500">프로그램을 찾을 수 없습니다.</p>;
  }

  return (
    <>
      <PageTitle
        actions={
          <Link href={`/programs/${programId}`}>
            <Button variant="outline">돌아가기</Button>
          </Link>
        }
      >
        참가자 평가 - {program.name}
      </PageTitle>

      <div className="flex gap-6">
        {/* 좌측: 참가자 목록 */}
        <div className="w-80 flex-shrink-0">
          <h3 className="mb-3 text-sm font-medium text-gray-500">
            참가자 ({participants?.length ?? 0}명)
          </h3>
          <div className="max-h-[calc(100vh-200px)] divide-y overflow-y-auto rounded-lg border">
            {(!participants || participants.length === 0) && (
              <p className="p-4 text-sm text-gray-500">참가자가 없습니다.</p>
            )}
            {participants?.map((p: any) => {
              const statusBadge = PARTICIPATION_STATUS_BADGE[p.status];
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedId(p.id)}
                  className={`w-full p-3 text-left transition-colors hover:bg-gray-50 ${
                    selectedId === p.id ? 'border-l-2 border-l-blue-500 bg-blue-50' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{p.userName}</span>
                    {statusBadge && (
                      <Badge className={`text-xs ${statusBadge.className}`}>
                        {statusBadge.label}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-gray-500">{p.announcementName}</p>
                  <p className="mt-0.5 text-xs text-gray-400">
                    {p.evaluation ? `평가완료 (${p.evaluation.totalScore}점)` : '미평가'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 우측: 평가 폼 */}
        <div className="flex-1">
          {selectedParticipant ? (
            <EvaluationForm participant={selectedParticipant} programId={programId} />
          ) : (
            <div className="flex h-64 items-center justify-center text-gray-400">
              좌측 목록에서 참가자를 선택하세요.
            </div>
          )}
        </div>
      </div>
    </>
  );
}
