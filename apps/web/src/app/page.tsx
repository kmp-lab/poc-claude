import Link from 'next/link';

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="from-primary-50 bg-gradient-to-br to-white py-20">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <h1 className="mb-4 text-4xl font-bold md:text-5xl">
            청년의 해외 진출,
            <br />
            <span className="text-primary-600">비커넥트랩 아웃바운더</span>와 함께
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-lg text-gray-600">
            지역과 글로벌을 연결하는 청년 해외 진출 프로그램. 다양한 공고를 확인하고 지금 바로
            지원하세요.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              href="/announcements"
              className="bg-primary-600 hover:bg-primary-700 inline-flex items-center rounded-lg px-6 py-3 font-medium text-white transition-colors"
            >
              공고 보러가기
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center rounded-lg border border-gray-300 px-6 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              서비스 소개
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="mb-10 text-center text-2xl font-bold">프로그램 혜택</h2>
          <div className="grid gap-6 md:grid-cols-4">
            {[
              { title: '숙소 제공', desc: '활동 기간 동안 숙소를 제공합니다.' },
              { title: '활동비 지급', desc: '프로그램 참여 활동비를 지원합니다.' },
              { title: '전문가 멘토링', desc: '현직 전문가 및 임직원의 멘토링을 받습니다.' },
              { title: '수료증 발급', desc: '프로그램 수료 시 인증서를 발급합니다.' },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border p-6 text-center transition-shadow hover:shadow-md"
              >
                <h3 className="mb-2 font-semibold">{item.title}</h3>
                <p className="text-sm text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gray-50 py-16">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <h2 className="mb-4 text-2xl font-bold">지금 바로 시작하세요</h2>
          <p className="mb-6 text-gray-600">현재 모집 중인 프로그램을 확인하고 지원해보세요.</p>
          <Link
            href="/announcements"
            className="bg-primary-600 hover:bg-primary-700 inline-flex items-center rounded-lg px-6 py-3 font-medium text-white transition-colors"
          >
            공고 목록 보기
          </Link>
        </div>
      </section>
    </div>
  );
}
