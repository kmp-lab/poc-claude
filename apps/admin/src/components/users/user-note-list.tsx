'use client';

import { useState } from 'react';
import { Button } from '@beeoutbounder/ui';
import { formatDateTime } from '@beeoutbounder/shared';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

interface Note {
  id: string;
  content: string;
  createdByName: string;
  createdAt: Date;
}

interface UserNoteListProps {
  userId: string;
  notes: Note[];
}

export function UserNoteList({ userId, notes }: UserNoteListProps) {
  const [deleteTarget, setDeleteTarget] = useState<Note | null>(null);
  const utils = trpc.useUtils();

  const deleteMutation = trpc.user.deleteNote.useMutation({
    onSuccess: () => {
      utils.user.findById.invalidate({ id: userId });
      setDeleteTarget(null);
      toast.success('메모가 삭제되었습니다.');
    },
    onError: (error: unknown) => {
      toast.error((error as any).message);
    },
  });

  if (notes.length === 0) {
    return <p className="text-sm text-gray-500">등록된 메모가 없습니다.</p>;
  }

  return (
    <>
      <div className="space-y-3">
        {notes.map((note) => (
          <div key={note.id} className="rounded-lg border p-3">
            <p className="whitespace-pre-wrap text-sm">{note.content}</p>
            <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
              <span>
                {note.createdByName} | {formatDateTime(note.createdAt)}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0 text-red-500 hover:text-red-700"
                onClick={() => setDeleteTarget(note)}
              >
                삭제
              </Button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="메모 삭제"
        description="이 메모를 삭제하시겠습니까?"
        onConfirm={() => deleteTarget && deleteMutation.mutate({ userId, noteId: deleteTarget.id })}
        isPending={deleteMutation.isPending}
        variant="destructive"
        confirmLabel="삭제"
      />
    </>
  );
}
