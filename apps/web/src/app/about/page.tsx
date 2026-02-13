import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '소개',
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      {/* Hero */}
      <section className="mb-16 text-center">
        <h1 className="mb-4 text-4xl font-bold">비커넥트랩 아웃바운더</h1>
        <p className="mx-auto max-w-2xl text-lg text-gray-600">
          청년들의 해외 진출을 돕는 프로그램입니다. 지역과 글로벌을 연결하고, 청년들이 세계 무대에서
          성장할 수 있도록 지원합니다.
        </p>
      </section>

      {/* Mission */}
      <section className="mb-16">
        <h2 className="mb-6 text-center text-2xl font-bold">미션</h2>
        <div className="grid gap-8 md:grid-cols-3">
          <div className="rounded-xl bg-gray-50 p-6 text-center">
            <div className="bg-primary-100 mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full">
              <svg
                className="text-primary-600 h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                />
              </svg>
            </div>
            <h3 className="mb-2 font-semibold">글로벌 연결</h3>
            <p className="text-sm text-gray-600">
              지역의 청년들이 해외 현장에서 직접 경험하고 성장할 수 있는 기회를 제공합니다.
            </p>
          </div>
          <div className="rounded-xl bg-gray-50 p-6 text-center">
            <div className="bg-primary-100 mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full">
              <svg
                className="text-primary-600 h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            </div>
            <h3 className="mb-2 font-semibold">인재 양성</h3>
            <p className="text-sm text-gray-600">
              전문가 멘토링, 직무 교육, 실무 경험을 통해 글로벌 인재로 성장할 수 있도록 돕습니다.
            </p>
          </div>
          <div className="rounded-xl bg-gray-50 p-6 text-center">
            <div className="bg-primary-100 mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full">
              <svg
                className="text-primary-600 h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
            </div>
            <h3 className="mb-2 font-semibold">지역 발전</h3>
            <p className="text-sm text-gray-600">
              해외 경험을 지역으로 환원하여, 지역 사회의 발전에 기여하는 선순환을 만듭니다.
            </p>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="mb-16">
        <h2 className="mb-6 text-center text-2xl font-bold">참여 과정</h2>
        <div className="mx-auto max-w-lg space-y-4">
          {[
            { step: '01', title: '공고 확인', desc: '모집 중인 프로그램 공고를 확인합니다.' },
            { step: '02', title: '지원서 제출', desc: '관심 있는 프로그램에 지원서를 제출합니다.' },
            { step: '03', title: '선발', desc: '서류 심사 및 면접을 통해 참가자를 선발합니다.' },
            { step: '04', title: '사전 교육', desc: '해외 활동에 필요한 사전 교육을 진행합니다.' },
            { step: '05', title: '현장 활동', desc: '해외 현장에서 직무 경험을 쌓습니다.' },
          ].map((item) => (
            <div key={item.step} className="flex items-start gap-4 rounded-lg bg-gray-50 p-4">
              <span className="text-primary-600 flex-shrink-0 text-lg font-bold">{item.step}</span>
              <div>
                <h3 className="font-semibold">{item.title}</h3>
                <p className="text-sm text-gray-600">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section className="rounded-xl bg-gray-50 p-8 text-center">
        <h2 className="mb-2 text-2xl font-bold">문의하기</h2>
        <p className="mb-4 text-gray-600">
          프로그램에 대해 궁금한 점이 있으시면 언제든 문의해주세요.
        </p>
        <p className="text-sm text-gray-500">이메일: contact@beeconnectlab.com</p>
      </section>
    </div>
  );
}
