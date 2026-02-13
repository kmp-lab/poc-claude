'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  createInterviewSchema,
  type CreateInterviewInput,
} from '@beeoutbounder/shared/src/schemas/interview.schema';
import { Button, Input, Textarea } from '@beeoutbounder/ui';

interface InterviewFormProps {
  mode: 'create' | 'edit';
  defaultValues?: Partial<CreateInterviewInput>;
  onSubmit: (data: CreateInterviewInput) => void;
  isPending: boolean;
}

export function InterviewForm({ mode, defaultValues, onSubmit, isPending }: InterviewFormProps) {
  const form = useForm<CreateInterviewInput>({
    resolver: zodResolver(createInterviewSchema),
    defaultValues: {
      title: '',
      description: '',
      thumbnailUrl: '',
      linkUrl: '',
      ...defaultValues,
    },
  });

  const handleSubmit = form.handleSubmit((data) => {
    onSubmit(data);
  });

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      <Input
        label="제목"
        placeholder="인터뷰 제목을 입력해주세요"
        error={form.formState.errors.title?.message}
        {...form.register('title')}
      />

      <Textarea
        label="설명"
        placeholder="인터뷰 내용을 입력해주세요"
        className="min-h-[120px]"
        error={form.formState.errors.description?.message}
        {...form.register('description')}
      />

      <Input
        label="썸네일 URL"
        placeholder="https://example.com/image.jpg"
        error={form.formState.errors.thumbnailUrl?.message}
        {...form.register('thumbnailUrl')}
      />

      <Input
        label="링크 URL"
        placeholder="https://brunch.co.kr/@example/1"
        error={form.formState.errors.linkUrl?.message}
        {...form.register('linkUrl')}
      />

      <div className="flex gap-3 pt-4">
        <Button type="submit" disabled={isPending}>
          {isPending
            ? mode === 'create'
              ? '등록 중...'
              : '수정 중...'
            : mode === 'create'
              ? '등록'
              : '수정'}
        </Button>
        <Button type="button" variant="outline" onClick={() => window.history.back()}>
          취소
        </Button>
      </div>
    </form>
  );
}
