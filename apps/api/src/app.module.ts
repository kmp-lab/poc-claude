import * as path from 'path';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TrpcModule } from './trpc/trpc.module';
import { AuthModule } from './modules/auth.module';
import { ProgramModule } from './modules/program.module';
import { AnnouncementModule } from './modules/announcement.module';
import { ApplicationModule } from './modules/application.module';
import { UserModule } from './modules/user.module';
import { InterviewModule } from './modules/interview.module';
import { ExportModule } from './modules/export.module';
import { HealthController } from './controllers/health.controller';
import { OAuthController } from './controllers/oauth.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [path.resolve(process.cwd(), '.env'), path.resolve(process.cwd(), '../../.env')],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get<string>('DB_USER', 'postgres'),
        password: config.get<string>('DB_PASSWORD', 'postgres'),
        database: config.get<string>('DB_NAME', 'beeoutbounder'),
        autoLoadEntities: true,
        synchronize: config.get<string>('NODE_ENV', 'development') !== 'production',
      }),
    }),
    AuthModule,
    ProgramModule,
    AnnouncementModule,
    ApplicationModule,
    UserModule,
    InterviewModule,
    ExportModule,
    TrpcModule,
  ],
  controllers: [HealthController, OAuthController],
})
export class AppModule {}
