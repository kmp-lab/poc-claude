interface InterviewCardProps {
  interview: {
    id: string;
    title: string;
    description: string;
    thumbnailUrl: string | null;
    linkUrl: string;
    createdAt: Date;
  };
}

export function InterviewCard({ interview }: InterviewCardProps) {
  return (
    <a
      href={interview.linkUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="block overflow-hidden rounded-lg border transition-shadow hover:shadow-md"
    >
      {interview.thumbnailUrl ? (
        <img
          src={interview.thumbnailUrl}
          alt={interview.title}
          className="h-48 w-full object-cover"
        />
      ) : (
        <div className="flex h-48 w-full items-center justify-center bg-gray-100">
          <svg
            className="h-12 w-12 text-gray-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z"
            />
          </svg>
        </div>
      )}
      <div className="p-4">
        <h3 className="line-clamp-2 font-semibold">{interview.title}</h3>
        <p className="mt-1 line-clamp-3 text-sm text-gray-600">{interview.description}</p>
      </div>
    </a>
  );
}
