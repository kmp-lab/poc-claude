import Link from 'next/link';
import { Button } from '@beeoutbounder/ui';

export default function NotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-4">
      <h2 className="mb-2 text-4xl font-bold text-gray-300">404</h2>
      <p className="mb-1 text-lg font-medium">페이지를 찾을 수 없습니다</p>
      <p className="mb-6 text-gray-600">요청하신 페이지가 존재하지 않거나 이동되었습니다.</p>
      <Link href="/programs">
        <Button>프로그램 목록으로</Button>
      </Link>
    </div>
  );
}
