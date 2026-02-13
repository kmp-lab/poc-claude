'use client';

import { useRouter } from 'next/navigation';
import { PageTitle } from '@/components/shared/page-title';
import { InterviewForm } from '@/components/interviews/interview-form';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

export default function NewInterviewPage() {
  const router = useRouter();

  const createMutation = trpc.interview.create.useMutation({
    onSuccess: () => {
      toast.success('인터뷰가 등록되었습니다.');
      router.push('/interviews');
    },
    onError: (error: unknown) => {
      toast.error((error as any).message);
    },
  });

  return (
    <>
      <PageTitle>인터뷰 등록</PageTitle>
      <InterviewForm
        mode="create"
        onSubmit={(data) => createMutation.mutate(data)}
        isPending={createMutation.isPending}
      />
    </>
  );
}
