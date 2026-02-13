'use client';

import { useState } from 'react';
import { Button, Badge } from '@beeoutbounder/ui';
import { ApplicationStatus, ApplicationDomain } from '@beeoutbounder/shared';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';

function statusLabel(status: string): string {
  switch (status) {
    case ApplicationStatus.SUBMITTED:
      return '지원완료';
    case ApplicationStatus.FIRST_PASS:
      return '1차합격';
    case ApplicationStatus.FINAL_PASS:
      return '최종합격';
    case ApplicationStatus.REJECTED:
      return '불합격';
    default:
      return status;
  }
}

function statusVariant(status: string): 'secondary' | 'default' | 'success' | 'destructive' {
  switch (status) {
    case ApplicationStatus.SUBMITTED:
      return 'secondary';
    case ApplicationStatus.FIRST_PASS:
      return 'default';
    case ApplicationStatus.FINAL_PASS:
      return 'success';
    case ApplicationStatus.REJECTED:
      return 'destructive';
    default:
      return 'secondary';
  }
}

interface StatusChangeButtonProps {
  currentStatus: ApplicationStatus;
  onChangeStatus: (newStatus: ApplicationStatus) => void;
  isPending?: boolean;
}

export function StatusChangeButton({
  currentStatus,
  onChangeStatus,
  isPending,
}: StatusChangeButtonProps) {
  const [confirmStatus, setConfirmStatus] = useState<ApplicationStatus | null>(null);

  const availableTransitions = ApplicationDomain.getAvailableTransitions(currentStatus);

  if (availableTransitions.length === 0) {
    return null;
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm text-gray-500">상태 변경:</span>
        {availableTransitions.map((status) => (
          <Button
            key={status}
            variant="outline"
            size="sm"
            onClick={() => setConfirmStatus(status)}
            disabled={isPending}
          >
            <Badge variant={statusVariant(status)} className="mr-1">
              {statusLabel(status)}
            </Badge>
            (으)로 변경
          </Button>
        ))}
      </div>

      <ConfirmDialog
        open={!!confirmStatus}
        onOpenChange={(open) => !open && setConfirmStatus(null)}
        title="상태 변경"
        description={
          confirmStatus
            ? `${statusLabel(currentStatus)}에서 ${statusLabel(confirmStatus)}(으)로 변경하시겠습니까?${
                confirmStatus === ApplicationStatus.FINAL_PASS
                  ? ' 최종합격 시 참여자로 자동 등록됩니다.'
                  : ''
              }`
            : ''
        }
        onConfirm={() => {
          if (confirmStatus) {
            onChangeStatus(confirmStatus);
            setConfirmStatus(null);
          }
        }}
        isPending={isPending}
        confirmLabel="변경"
      />
    </>
  );
}
