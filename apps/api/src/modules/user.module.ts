import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  UserEntity,
  UserNoteEntity,
  UserTagEntity,
  ApplicationEntity,
  ParticipationEntity,
} from '@beeoutbounder/db';
import { UserNoteService } from '../services/user-note.service';
import { UserTagService } from '../services/user-tag.service';
import { UserNoteRepository } from '../repositories/user-note.repository';
import { UserTagRepository } from '../repositories/user-tag.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      UserNoteEntity,
      UserTagEntity,
      ApplicationEntity,
      ParticipationEntity,
    ]),
  ],
  providers: [UserNoteService, UserTagService, UserNoteRepository, UserTagRepository],
  exports: [UserNoteService, UserTagService],
})
export class UserModule {}
