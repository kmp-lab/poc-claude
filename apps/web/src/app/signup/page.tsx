'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { signupSchema, type SignupInput } from '@beeoutbounder/shared/src/schemas/auth.schema';
import { Gender } from '@beeoutbounder/shared/src/enums';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
  cn,
} from '@beeoutbounder/ui';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';

const GENDER_OPTIONS = [
  { value: Gender.MALE, label: '남성' },
  { value: Gender.FEMALE, label: '여성' },
];

const TERMS = [
  { id: 'age', label: '만 14세 이상입니다.', required: true },
  { id: 'service', label: '서비스 이용약관에 동의합니다.', required: true },
  { id: 'privacy', label: '개인정보 수집 및 이용에 동의합니다.', required: true },
  { id: 'marketing', label: '마케팅 정보 수신에 동의합니다. (선택)', required: false },
] as const;

export default function SignupPage() {
  const router = useRouter();
  const [termsAgreed, setTermsAgreed] = useState<Record<string, boolean>>({
    age: false,
    service: false,
    privacy: false,
    marketing: false,
  });

  const form = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      email: '',
      password: '',
      name: '',
      phone: '',
      birthDate: '',
      gender: Gender.MALE,
      residence: '',
      interestedRegions: [],
      desiredJob: '',
      skills: '',
      marketingConsent: false,
    },
  });

  const signupMutation = trpc.auth.signup.useMutation({
    onSuccess: () => {
      toast.success('회원가입이 완료되었습니다. 로그인해주세요.');
      router.push('/login');
    },
    onError: (error: unknown) => {
      toast.error((error as Error).message);
    },
  });

  const requiredTermsAgreed = TERMS.filter((t) => t.required).every((t) => termsAgreed[t.id]);

  const allTermsAgreed = TERMS.every((t) => termsAgreed[t.id]);

  const toggleAllTerms = () => {
    const newValue = !allTermsAgreed;
    const updated: Record<string, boolean> = {};
    TERMS.forEach((t) => {
      updated[t.id] = newValue;
    });
    setTermsAgreed(updated);
  };

  const toggleTerm = (id: string) => {
    setTermsAgreed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSubmit = form.handleSubmit((data) => {
    if (!requiredTermsAgreed) {
      toast.error('필수 약관에 동의해주세요.');
      return;
    }
    signupMutation.mutate({
      ...data,
      marketingConsent: termsAgreed.marketing,
    });
  });

  const [passwordConfirm, setPasswordConfirm] = useState('');
  const passwordValue = form.watch('password');
  const passwordMismatch = passwordConfirm.length > 0 && passwordValue !== passwordConfirm;

  return (
    <div className="flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">회원가입</CardTitle>
          <p className="mt-1 text-sm text-gray-500">비커넥트랩 아웃바운더</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Section 1: Account Info */}
            <section>
              <h2 className="mb-4 border-b pb-2 text-lg font-semibold">계정 정보</h2>
              <div className="space-y-4">
                <Input
                  label="이메일"
                  type="email"
                  placeholder="example@email.com"
                  error={form.formState.errors.email?.message}
                  {...form.register('email')}
                />
                <Input
                  label="비밀번호"
                  type="password"
                  placeholder="8~16자, 영문+숫자+특수기호"
                  error={form.formState.errors.password?.message}
                  {...form.register('password')}
                />
                <div className="w-full">
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    비밀번호 확인
                  </label>
                  <input
                    type="password"
                    placeholder="비밀번호를 다시 입력해주세요"
                    value={passwordConfirm}
                    onChange={(e) => setPasswordConfirm(e.target.value)}
                    className={cn(
                      'flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm',
                      'placeholder:text-gray-400',
                      'focus:ring-primary-500 focus:border-transparent focus:outline-none focus:ring-2',
                      passwordMismatch ? 'border-red-500' : 'border-gray-300',
                    )}
                  />
                  {passwordMismatch && (
                    <p className="mt-1 text-sm text-red-500">비밀번호가 일치하지 않습니다.</p>
                  )}
                </div>
              </div>
            </section>

            {/* Section 2: Additional Info */}
            <section>
              <h2 className="mb-4 border-b pb-2 text-lg font-semibold">부가 정보</h2>
              <div className="space-y-4">
                <Input
                  label="이름"
                  placeholder="이름을 입력해주세요"
                  error={form.formState.errors.name?.message}
                  {...form.register('name')}
                />
                <Input
                  label="전화번호"
                  type="tel"
                  placeholder="01012345678"
                  error={form.formState.errors.phone?.message}
                  {...form.register('phone')}
                />
                <Input
                  label="생년월일"
                  type="date"
                  error={form.formState.errors.birthDate?.message}
                  {...form.register('birthDate')}
                />
                <Select
                  label="성별"
                  options={GENDER_OPTIONS}
                  error={form.formState.errors.gender?.message}
                  {...form.register('gender')}
                />
                <Input
                  label="거주지 (선택)"
                  placeholder="거주 지역을 입력해주세요"
                  {...form.register('residence')}
                />
                <Input
                  label="희망직무 (선택)"
                  placeholder="희망 직무를 입력해주세요"
                  {...form.register('desiredJob')}
                />
                <Input
                  label="보유역량 (선택)"
                  placeholder="보유 역량을 입력해주세요"
                  {...form.register('skills')}
                />
              </div>
            </section>

            {/* Section 3: Terms */}
            <section>
              <h2 className="mb-4 border-b pb-2 text-lg font-semibold">약관 동의</h2>
              <div className="space-y-3">
                {/* Select All */}
                <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-gray-50 p-3">
                  <input
                    type="checkbox"
                    checked={allTermsAgreed}
                    onChange={toggleAllTerms}
                    className="text-primary-600 focus:ring-primary-500 h-4 w-4 rounded border-gray-300"
                  />
                  <span className="text-sm font-medium">전체 동의</span>
                </label>
                {TERMS.map((term) => (
                  <label key={term.id} className="flex cursor-pointer items-center gap-2 px-3 py-2">
                    <input
                      type="checkbox"
                      checked={termsAgreed[term.id]}
                      onChange={() => toggleTerm(term.id)}
                      className="text-primary-600 focus:ring-primary-500 h-4 w-4 rounded border-gray-300"
                    />
                    <span className="text-sm text-gray-700">
                      {term.required && <span className="mr-1 text-red-500">[필수]</span>}
                      {term.label}
                    </span>
                  </label>
                ))}
              </div>
            </section>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={signupMutation.isPending || !requiredTermsAgreed || passwordMismatch}
            >
              {signupMutation.isPending ? '가입 중...' : '회원가입'}
            </Button>

            <p className="text-center text-sm text-gray-500">
              이미 계정이 있으신가요?{' '}
              <Link href="/login" className="text-primary-600 font-medium hover:underline">
                로그인
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
