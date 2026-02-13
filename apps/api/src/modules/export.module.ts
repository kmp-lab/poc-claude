import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity, ApplicationEntity } from '@beeoutbounder/db';
import { ExportController } from '../controllers/export.controller';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity, ApplicationEntity])],
  controllers: [ExportController],
})
export class ExportModule {}
