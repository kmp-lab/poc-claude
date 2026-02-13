'use client';

import { useState } from 'react';
import { Button, Textarea } from '@beeoutbounder/ui';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

interface UserNoteFormProps {
  userId: string;
}

export function UserNoteForm({ userId }: UserNoteFormProps) {
  const [content, setContent] = useState('');
  const utils = trpc.useUtils();

  const mutation = trpc.user.addNote.useMutation({
    onSuccess: () => {
      utils.user.findById.invalidate({ id: userId });
      setContent('');
      toast.success('메모가 저장되었습니다.');
    },
    onError: (error: unknown) => {
      toast.error((error as any).message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    mutation.mutate({ userId, content: content.trim() });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="메모를 입력하세요"
        rows={3}
      />
      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={!content.trim() || mutation.isPending}>
          {mutation.isPending ? '저장 중...' : '메모 저장'}
        </Button>
      </div>
    </form>
  );
}
