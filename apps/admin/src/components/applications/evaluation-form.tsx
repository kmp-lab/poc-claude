'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  applicationEvaluationSchema,
  type ApplicationEvaluationInput,
  EVALUATION_MEMO_MAX_LENGTH,
} from '@beeoutbounder/shared';
import { Button, Input, Textarea } from '@beeoutbounder/ui';

interface EvaluationFormProps {
  applicationId: string;
  onSubmit: (data: ApplicationEvaluationInput) => void;
  isPending?: boolean;
}

export function EvaluationForm({ applicationId, onSubmit, isPending }: EvaluationFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ApplicationEvaluationInput>({
    resolver: zodResolver(applicationEvaluationSchema),
    defaultValues: {
      applicationId,
      score1: 0,
      score2: 0,
      score3: 0,
      memo: '',
    },
  });

  const score1 = watch('score1') || 0;
  const score2 = watch('score2') || 0;
  const score3 = watch('score3') || 0;
  const totalScore = score1 + score2 + score3;
  const memo = watch('memo') || '';

  const handleFormSubmit = (data: ApplicationEvaluationInput) => {
    onSubmit(data);
    reset();
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <h3 className="text-lg font-semibold">평가 등록</h3>

      <div className="grid grid-cols-3 gap-4">
        <Input
          label="항목1 점수"
          type="number"
          {...register('score1', { valueAsNumber: true })}
          error={errors.score1?.message}
        />
        <Input
          label="항목2 점수"
          type="number"
          {...register('score2', { valueAsNumber: true })}
          error={errors.score2?.message}
        />
        <Input
          label="항목3 점수"
          type="number"
          {...register('score3', { valueAsNumber: true })}
          error={errors.score3?.message}
        />
      </div>

      <div className="text-sm text-gray-600">
        합계 점수: <span className="font-semibold text-gray-900">{totalScore}점</span>
      </div>

      <div>
        <Textarea
          label={`메모 (${memo.length}/${EVALUATION_MEMO_MAX_LENGTH})`}
          {...register('memo')}
          error={errors.memo?.message}
          rows={3}
        />
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isPending}>
          {isPending ? '등록 중...' : '평가 등록'}
        </Button>
      </div>
    </form>
  );
}
