'use client';

import { useState } from 'react';
import { Button } from '@beeoutbounder/ui';
import { AccountStatus } from '@beeoutbounder/shared';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

interface AccountStatusButtonProps {
  userId: string;
  currentStatus: string;
}

export function AccountStatusButton({ userId, currentStatus }: AccountStatusButtonProps) {
  const [open, setOpen] = useState(false);
  const utils = trpc.useUtils();

  const isActive = currentStatus === AccountStatus.ACTIVE;
  const nextStatus = isActive ? AccountStatus.INACTIVE : AccountStatus.ACTIVE;

  const mutation = trpc.user.changeAccountStatus.useMutation({
    onSuccess: () => {
      utils.user.findById.invalidate({ id: userId });
      utils.user.list.invalidate();
      setOpen(false);
      toast.success(isActive ? '계정이 비활성화되었습니다.' : '계정이 활성화되었습니다.');
    },
    onError: (error: unknown) => {
      toast.error((error as any).message);
    },
  });

  return (
    <>
      <Button variant={isActive ? 'outline' : 'default'} size="sm" onClick={() => setOpen(true)}>
        {isActive ? '비활성화' : '활성화'}
      </Button>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={isActive ? '계정 비활성화' : '계정 활성화'}
        description={
          isActive
            ? '이 사용자의 계정을 비활성화하시겠습니까? 로그인이 불가능해집니다.'
            : '이 사용자의 계정을 활성화하시겠습니까? 다시 로그인이 가능합니다.'
        }
        onConfirm={() => mutation.mutate({ userId, accountStatus: nextStatus })}
        isPending={mutation.isPending}
        variant={isActive ? 'destructive' : 'default'}
        confirmLabel={isActive ? '비활성화' : '활성화'}
      />
    </>
  );
}
