'use client';

import { useState } from 'react';
import { Button } from '@beeoutbounder/ui';
import { formatDateTime } from '@beeoutbounder/shared';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';

interface Evaluation {
  id: string;
  score1: number;
  score2: number;
  score3: number;
  totalScore: number;
  memo: string | null;
  evaluatedBy: { id: string; name: string } | null;
  createdAt: string;
}

interface EvaluationHistoryProps {
  evaluations?: Evaluation[];
  isLoading?: boolean;
  onDelete?: (evaluationId: string) => void;
  isDeleting?: boolean;
}

export function EvaluationHistory({
  evaluations,
  isLoading,
  onDelete,
  isDeleting,
}: EvaluationHistoryProps) {
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">평가 이력</h3>
        <div className="animate-pulse space-y-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="h-20 rounded-lg bg-gray-100" />
          ))}
        </div>
      </div>
    );
  }

  if (!evaluations || evaluations.length === 0) {
    return (
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">평가 이력</h3>
        <p className="text-sm text-gray-500">등록된 평가가 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold">평가 이력 ({evaluations.length})</h3>

      <div className="space-y-3">
        {evaluations.map((ev) => (
          <div key={ev.id} className="rounded-lg border p-4">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-4 text-sm">
                  <span>
                    항목1: <span className="font-medium">{ev.score1}</span>
                  </span>
                  <span>
                    항목2: <span className="font-medium">{ev.score2}</span>
                  </span>
                  <span>
                    항목3: <span className="font-medium">{ev.score3}</span>
                  </span>
                  <span className="text-primary-600 font-semibold">합계: {ev.totalScore}</span>
                </div>
                {ev.memo && <p className="mt-1 text-sm text-gray-600">{ev.memo}</p>}
                <p className="text-xs text-gray-400">
                  {ev.evaluatedBy?.name ?? '알 수 없음'} | {formatDateTime(ev.createdAt)}
                </p>
              </div>
              {onDelete && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDeleteTarget(ev.id)}
                  className="text-red-500 hover:text-red-700"
                >
                  삭제
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="평가 삭제"
        description="이 평가를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다."
        variant="destructive"
        confirmLabel="삭제"
        onConfirm={() => {
          if (deleteTarget && onDelete) {
            onDelete(deleteTarget);
            setDeleteTarget(null);
          }
        }}
        isPending={isDeleting}
      />
    </div>
  );
}
