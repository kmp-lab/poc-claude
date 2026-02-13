interface PageTitleProps {
  children: React.ReactNode;
  count?: number;
  actions?: React.ReactNode;
}

export function PageTitle({ children, count, actions }: PageTitleProps) {
  return (
    <div className="mb-6 flex items-center justify-between">
      <h1 className="text-2xl font-bold">
        {children}
        {count !== undefined && (
          <span className="ml-2 text-lg text-gray-400">({count.toLocaleString()})</span>
        )}
      </h1>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}
