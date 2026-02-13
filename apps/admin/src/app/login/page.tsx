'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  adminLoginSchema,
  type AdminLoginInput,
} from '@beeoutbounder/shared/src/schemas/auth.schema';
import { Button, Card, CardContent, CardHeader, CardTitle, Input } from '@beeoutbounder/ui';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';

export default function AdminLoginPage() {
  const router = useRouter();

  const form = useForm<AdminLoginInput>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const loginMutation = trpc.adminAuth.login.useMutation({
    onSuccess: () => {
      toast.success('로그인되었습니다.');
      router.push('/programs');
    },
    onError: (error: unknown) => {
      toast.error((error as any).message);
    },
  });

  const handleSubmit = form.handleSubmit((data) => {
    loginMutation.mutate(data);
  });

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">관리자 로그인</CardTitle>
        <p className="mt-1 text-sm text-gray-500">비커넥트랩 아웃바운더</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="이메일"
            type="email"
            placeholder="admin@example.com"
            error={form.formState.errors.email?.message}
            {...form.register('email')}
          />
          <Input
            label="비밀번호"
            type="password"
            placeholder="비밀번호를 입력해주세요"
            error={form.formState.errors.password?.message}
            {...form.register('password')}
          />

          <Button type="submit" className="w-full" size="lg" disabled={loginMutation.isPending}>
            {loginMutation.isPending ? '로그인 중...' : '로그인'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
