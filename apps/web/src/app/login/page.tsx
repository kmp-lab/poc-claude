'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@beeoutbounder/ui';

export default function LoginPage() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const handleKakaoLogin = () => {
    // OAuth flow - redirect to API for Kakao auth
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
    window.location.href = `${apiUrl}/auth/oauth/kakao?redirect=${encodeURIComponent(redirect)}`;
  };

  const handleGoogleLogin = () => {
    // OAuth flow - redirect to API for Google auth
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
    window.location.href = `${apiUrl}/auth/oauth/google?redirect=${encodeURIComponent(redirect)}`;
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">로그인</CardTitle>
          <p className="mt-1 text-sm text-gray-500">비커넥트랩 아웃바운더에 오신 것을 환영합니다</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Kakao Login */}
          <Button
            className="bg-kakao w-full font-medium text-gray-900 hover:bg-yellow-400"
            size="lg"
            onClick={handleKakaoLogin}
          >
            <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 3C6.477 3 2 6.463 2 10.691c0 2.722 1.785 5.108 4.478 6.457-.168.612-.61 2.218-.698 2.564-.11.429.157.422.33.307.136-.09 2.168-1.478 3.047-2.076.564.083 1.143.126 1.732.126h.111C16.477 18.07 22 14.62 22 10.691 22 6.463 17.523 3 12 3z" />
            </svg>
            카카오로 시작하기
          </Button>

          {/* Google Login */}
          <Button
            variant="outline"
            className="w-full font-medium"
            size="lg"
            onClick={handleGoogleLogin}
          >
            <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            구글로 시작하기
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-gray-400">또는</span>
            </div>
          </div>

          {/* Email Login */}
          <Link href={`/login/email?redirect=${encodeURIComponent(redirect)}`}>
            <Button variant="outline" className="w-full" size="lg">
              이메일로 로그인
            </Button>
          </Link>

          <p className="text-center text-sm text-gray-500">
            계정이 없으신가요?{' '}
            <Link href="/signup" className="text-primary-600 font-medium hover:underline">
              회원가입
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
