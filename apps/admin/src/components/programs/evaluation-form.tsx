'use client';

import { useState, useEffect } from 'react';
import { Button, Input, Select } from '@beeoutbounder/ui';
import { ParticipationStatus } from '@beeoutbounder/shared';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

interface Participant {
  id: string;
  userId: string;
  userName: string;
  announcementName: string;
  jobType?: string;
  status: string;
  evaluation: {
    totalScore: number;
    role: string | null;
    comment: string | null;
    evaluatedBy: { id: string; name: string } | null;
  } | null;
}

interface EvaluationFormProps {
  participant: Participant;
  programId: string;
}

const CRITERIA_LABELS = ['평가항목 1', '평가항목 2', '평가항목 3'];
const MAX_SCORE = 10;

export function EvaluationForm({ participant, programId }: EvaluationFormProps) {
  const utils = trpc.useUtils();

  const [scores, setScores] = useState<number[]>([0, 0, 0]);
  const [role, setRole] = useState('');
  const [comment, setComment] = useState('');
  const [participationStatus, setParticipationStatus] = useState(
    participant.status === 'COMPLETED' || participant.status === 'DROPPED'
      ? participant.status
      : ParticipationStatus.COMPLETED,
  );

  useEffect(() => {
    if (participant.evaluation) {
      const eval_ = participant.evaluation;
      setRole(eval_.role ?? '');
      setComment(eval_.comment ?? '');
    } else {
      setScores([0, 0, 0]);
      setRole('');
      setComment('');
    }
    setParticipationStatus(
      participant.status === 'COMPLETED' || participant.status === 'DROPPED'
        ? participant.status
        : ParticipationStatus.COMPLETED,
    );
  }, [participant]);

  const totalScore = scores.reduce((sum, s) => sum + s, 0);

  const evaluateMutation = trpc.program.evaluateParticipant.useMutation({
    onSuccess: () => {
      toast.success('평가가 저장되었습니다.');
      utils.program.listParticipants.invalidate({ programId });
    },
    onError: (error: unknown) => {
      toast.error((error as any).message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const criteriaScores: Record<string, number> = {};
    CRITERIA_LABELS.forEach((label, i) => {
      criteriaScores[label] = scores[i];
    });

    evaluateMutation.mutate({
      participationId: participant.id,
      criteriaScores,
      totalScore,
      role: role || undefined,
      comment: comment || undefined,
      participationStatus: participationStatus as any,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="rounded-lg bg-gray-50 p-4">
        <p className="font-medium">{participant.userName}</p>
        <p className="text-sm text-gray-500">
          {participant.announcementName} / {participant.jobType}
        </p>
        <p className="mt-1 text-sm">
          평가 상태:{' '}
          <span className={participant.evaluation ? 'text-green-600' : 'text-gray-500'}>
            {participant.evaluation ? '완료' : '미완료'}
          </span>
        </p>
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium">평가 항목별 점수</label>
        {CRITERIA_LABELS.map((label, i) => (
          <div key={label} className="flex items-center gap-3">
            <span className="w-24 text-sm text-gray-600">{label}</span>
            <input
              type="range"
              min={0}
              max={MAX_SCORE}
              value={scores[i]}
              onChange={(e) => {
                const next = [...scores];
                next[i] = Number(e.target.value);
                setScores(next);
              }}
              className="flex-1"
            />
            <span className="w-10 text-right text-sm font-medium">
              {scores[i]}/{MAX_SCORE}
            </span>
          </div>
        ))}
        <div className="flex items-center justify-end gap-2 pt-1">
          <span className="text-sm font-medium text-gray-600">총점:</span>
          <span className="text-lg font-bold">
            {totalScore}/{MAX_SCORE * CRITERIA_LABELS.length}
          </span>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">역할</label>
        <Input
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="역할을 입력하세요 (선택)"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">평가 코멘트</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="평가 코멘트를 입력하세요 (선택)"
          className="min-h-[80px] w-full rounded-md border px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">참여 상태 변경</label>
        <Select
          value={participationStatus}
          onChange={(e) => setParticipationStatus(e.target.value)}
        >
          <option value={ParticipationStatus.COMPLETED}>수료</option>
          <option value={ParticipationStatus.DROPPED}>중도이탈</option>
          <option value={ParticipationStatus.ACTIVE}>활동중</option>
          <option value={ParticipationStatus.ENDED}>활동기간종료</option>
        </Select>
      </div>

      <Button type="submit" className="w-full" disabled={evaluateMutation.isPending}>
        {evaluateMutation.isPending ? '저장 중...' : '저장하기'}
      </Button>
    </form>
  );
}
