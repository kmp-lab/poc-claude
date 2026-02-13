import { Injectable } from '@nestjs/common';
import { appRouter } from './router';
import { createContextFactory, type CreateContextDeps } from './context';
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

@Injectable()
export class TrpcService {
  readonly appRouter = appRouter;

  constructor(
    private readonly userService: UserService,
    private readonly adminService: AdminService,
    private readonly authService: AuthService,
    private readonly programService: ProgramService,
    private readonly announcementService: AnnouncementService,
    private readonly applicationService: ApplicationService,
    private readonly applicationEvaluationService: ApplicationEvaluationService,
    private readonly interviewService: InterviewService,
    private readonly participationService: ParticipationService,
    private readonly programEvaluationService: ProgramEvaluationService,
    private readonly userNoteService: UserNoteService,
    private readonly userTagService: UserTagService,
  ) {}

  createContext() {
    const deps: CreateContextDeps = {
      userService: this.userService,
      adminService: this.adminService,
      authService: this.authService,
      programService: this.programService,
      announcementService: this.announcementService,
      applicationService: this.applicationService,
      applicationEvaluationService: this.applicationEvaluationService,
      interviewService: this.interviewService,
      participationService: this.participationService,
      programEvaluationService: this.programEvaluationService,
      userNoteService: this.userNoteService,
      userTagService: this.userTagService,
    };
    return createContextFactory(deps);
  }
}
