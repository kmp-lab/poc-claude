export function Footer() {
  return (
    <footer className="border-t bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="text-sm text-gray-500">
          <p className="font-medium text-gray-700">비커넥트랩</p>
          <p className="mt-1">청년 해외 진출 프로그램</p>
          <p className="mt-4 text-xs text-gray-400">
            &copy; {new Date().getFullYear()} BeeConnectLab. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
