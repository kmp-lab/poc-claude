import { createTRPCReact } from '@trpc/react-query';
import type { AppRouter } from '@beeoutbounder/api/router';

export const trpc = createTRPCReact<AppRouter>();
