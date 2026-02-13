'use client';

import { useRouter } from 'next/navigation';
import { Skeleton } from '@beeoutbounder/ui';
import { PageTitle } from '@/components/shared/page-title';
import { InterviewForm } from '@/components/interviews/interview-form';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

export default function EditInterviewPage({ params }: { params: { id: string } }) {
  const router = useRouter();

  const { data, isLoading } = trpc.interview.findById.useQuery({ id: params.id });

  const updateMutation = trpc.interview.update.useMutation({
    onSuccess: () => {
      toast.success('인터뷰가 수정되었습니다.');
      router.push('/interviews');
    },
    onError: (error: unknown) => {
      toast.error((error as any).message);
    },
  });

  if (isLoading) {
    return (
      <>
        <PageTitle>인터뷰 수정</PageTitle>
        <div className="max-w-2xl space-y-6">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </>
    );
  }

  if (!data) {
    return (
      <>
        <PageTitle>인터뷰 수정</PageTitle>
        <p className="text-gray-500">인터뷰를 찾을 수 없습니다.</p>
      </>
    );
  }

  return (
    <>
      <PageTitle>인터뷰 수정</PageTitle>
      <InterviewForm
        mode="edit"
        defaultValues={{
          title: data.title,
          description: data.description,
          thumbnailUrl: data.thumbnailUrl || '',
          linkUrl: data.linkUrl,
        }}
        onSubmit={(formData) => updateMutation.mutate({ id: params.id, ...formData })}
        isPending={updateMutation.isPending}
      />
    </>
  );
}
