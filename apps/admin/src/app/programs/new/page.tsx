'use client';

import { useRouter } from 'next/navigation';
import { PageTitle } from '@/components/shared/page-title';
import { ProgramForm } from '@/components/programs/program-form';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

export default function NewProgramPage() {
  const router = useRouter();

  const createMutation = trpc.program.create.useMutation({
    onSuccess: () => {
      toast.success('프로그램이 등록되었습니다.');
      router.push('/programs');
    },
    onError: (error: unknown) => {
      toast.error((error as any).message);
    },
  });

  return (
    <>
      <PageTitle>프로그램 등록</PageTitle>
      <ProgramForm
        mode="create"
        onSubmit={(data) => createMutation.mutate(data)}
        isPending={createMutation.isPending}
      />
    </>
  );
}
