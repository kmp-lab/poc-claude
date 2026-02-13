import { router } from './middlewares/auth.middleware';
import { authRouter } from './routers/auth.router';
import { adminAuthRouter } from './routers/admin-auth.router';
import { programRouter } from './routers/program.router';
import { announcementRouter } from './routers/announcement.router';
import { applicationRouter } from './routers/application.router';
import { userRouter } from './routers/user.router';
import { interviewRouter } from './routers/interview.router';

export const appRouter = router({
  auth: authRouter,
  adminAuth: adminAuthRouter,
  program: programRouter,
  announcement: announcementRouter,
  application: applicationRouter,
  user: userRouter,
  interview: interviewRouter,
});

export type AppRouter = typeof appRouter;
