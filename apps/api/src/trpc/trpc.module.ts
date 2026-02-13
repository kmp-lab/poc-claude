import { Module } from '@nestjs/common';
import { TrpcService } from './trpc.service';
import { AuthModule } from '../modules/auth.module';
import { ProgramModule } from '../modules/program.module';
import { AnnouncementModule } from '../modules/announcement.module';
import { ApplicationModule } from '../modules/application.module';
import { UserModule } from '../modules/user.module';
import { InterviewModule } from '../modules/interview.module';

@Module({
  imports: [
    AuthModule,
    ProgramModule,
    AnnouncementModule,
    ApplicationModule,
    UserModule,
    InterviewModule,
  ],
  providers: [TrpcService],
  exports: [TrpcService],
})
export class TrpcModule {}
