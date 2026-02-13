import type { CreateExpressContextOptions } from '@trpc/server/adapters/express';
import type { UserService } from '../services/user.service';
import type { AdminService } from '../services/admin.service';
import type { AuthService } from '../services/auth.service';
import type { ProgramService } from '../services/program.service';
import type { AnnouncementService } from '../services/announcement.service';
import type { ApplicationService } from '../services/application.service';
import type { ApplicationEvaluationService } from '../services/application-evaluation.service';
import type { InterviewService } from '../services/interview.service';
import type { ParticipationService } from '../services/participation.service';
import type { ProgramEvaluationService } from '../services/program-evaluation.service';
import type { UserNoteService } from '../services/user-note.service';
import type { UserTagService } from '../services/user-tag.service';

export interface Context {
  user?: { id: string; type: 'user' | 'admin' };
  userService: UserService;
  adminService: AdminService;
  authService: AuthService;
  programService: ProgramService;
  announcementService: AnnouncementService;
  applicationService: ApplicationService;
  applicationEvaluationService: ApplicationEvaluationService;
  interviewService: InterviewService;
  participationService: ParticipationService;
  programEvaluationService: ProgramEvaluationService;
  userNoteService: UserNoteService;
  userTagService: UserTagService;
  req: CreateExpressContextOptions['req'];
  res: CreateExpressContextOptions['res'];
}

export interface CreateContextDeps {
  userService: UserService;
  adminService: AdminService;
  authService: AuthService;
  programService: ProgramService;
  announcementService: AnnouncementService;
  applicationService: ApplicationService;
  applicationEvaluationService: ApplicationEvaluationService;
  interviewService: InterviewService;
  participationService: ParticipationService;
  programEvaluationService: ProgramEvaluationService;
  userNoteService: UserNoteService;
  userTagService: UserTagService;
}

export function createContextFactory(deps: CreateContextDeps) {
  return async ({ req, res }: CreateExpressContextOptions): Promise<Context> => {
    const authHeader = req.headers.authorization;
    let user: Context['user'] | undefined;

    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      try {
        const payload = deps.authService.verifyAccessToken(token);
        user = { id: payload.id, type: payload.type };
      } catch {
        // Invalid token - user remains undefined
      }
    }

    return {
      user,
      userService: deps.userService,
      adminService: deps.adminService,
      authService: deps.authService,
      programService: deps.programService,
      announcementService: deps.announcementService,
      applicationService: deps.applicationService,
      applicationEvaluationService: deps.applicationEvaluationService,
      interviewService: deps.interviewService,
      participationService: deps.participationService,
      programEvaluationService: deps.programEvaluationService,
      userNoteService: deps.userNoteService,
      userTagService: deps.userTagService,
      req,
      res,
    };
  };
}
