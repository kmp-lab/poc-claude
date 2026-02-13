import { Controller, Get, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { UserEntity, ApplicationEntity } from '@beeoutbounder/db';

@Controller('export')
export class ExportController {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
    @InjectRepository(ApplicationEntity)
    private readonly applicationRepo: Repository<ApplicationEntity>,
  ) {}

  @Get('users')
  async exportUsers(@Res() res: Response) {
    const users = await this.userRepo.find({
      order: { createdAt: 'DESC' },
    });

    const header = [
      '이름',
      '이메일',
      '연락처',
      '성별',
      '생년월일',
      '거주지',
      '활동상태',
      '관심지역',
      '희망직무',
      '보유역량',
      '계정상태',
      '마케팅동의',
      '가입일시',
      '최근접속',
    ].join(',');

    const rows = users.map((u) => {
      return [
        escapeCsv(u.name),
        escapeCsv(u.email),
        escapeCsv(u.phone),
        u.gender === 'MALE' ? '남성' : '여성',
        formatDate(u.birthDate),
        escapeCsv(u.residence ?? ''),
        u.activityStatus,
        escapeCsv((u.interestedRegions ?? []).join('; ')),
        escapeCsv(u.desiredJob ?? ''),
        escapeCsv(u.skills ?? ''),
        accountStatusLabel(u.accountStatus),
        u.marketingConsent ? '동의' : '미동의',
        formatDateTime(u.createdAt),
        u.lastLoginAt ? formatDateTime(u.lastLoginAt) : '',
      ].join(',');
    });

    const csv = '\uFEFF' + [header, ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=users_${formatFileDate(new Date())}.csv`,
    );
    res.send(csv);
  }

  @Get('applications')
  async exportApplications(
    @Query('statuses') statuses: string,
    @Query('announcementIds') announcementIds: string,
    @Res() res: Response,
  ) {
    const qb = this.applicationRepo
      .createQueryBuilder('app')
      .leftJoinAndSelect('app.announcement', 'announcement')
      .leftJoinAndSelect('announcement.program', 'program')
      .leftJoinAndSelect('app.user', 'user');

    if (statuses) {
      const statusList = statuses.split(',').filter(Boolean);
      if (statusList.length > 0) {
        qb.andWhere('app.status IN (:...statuses)', { statuses: statusList });
      }
    }

    if (announcementIds) {
      const idList = announcementIds.split(',').filter(Boolean);
      if (idList.length > 0) {
        qb.andWhere('app.announcementId IN (:...announcementIds)', { announcementIds: idList });
      }
    }

    qb.orderBy('app.createdAt', 'DESC');
    const applications = await qb.getMany();

    const header = [
      '공고명',
      '프로그램명',
      '이름',
      '성별',
      '생년월일',
      '연락처',
      '이메일',
      '상태',
      '인지경로',
      '지원일시',
    ].join(',');

    const rows = applications.map((app) => {
      return [
        escapeCsv(app.announcement?.name ?? ''),
        escapeCsv(app.announcement?.program?.name ?? ''),
        escapeCsv(app.user?.name ?? ''),
        app.user?.gender === 'MALE' ? '남성' : app.user?.gender === 'FEMALE' ? '여성' : '',
        app.user?.birthDate ? formatDate(app.user.birthDate) : '',
        escapeCsv(app.user?.phone ?? ''),
        escapeCsv(app.user?.email ?? ''),
        applicationStatusLabel(app.status),
        escapeCsv(app.referralSource ?? ''),
        formatDateTime(app.createdAt),
      ].join(',');
    });

    const csv = '\uFEFF' + [header, ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=applications_${formatFileDate(new Date())}.csv`,
    );
    res.send(csv);
  }
}

function applicationStatusLabel(status: string): string {
  switch (status) {
    case 'SUBMITTED':
      return '지원완료';
    case 'FIRST_PASS':
      return '1차합격';
    case 'FINAL_PASS':
      return '최종합격';
    case 'REJECTED':
      return '불합격';
    default:
      return status;
  }
}

function escapeCsv(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function formatDate(date: Date | string): string {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDateTime(date: Date | string): string {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day} ${h}:${min}`;
}

function formatFileDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

function accountStatusLabel(status: string): string {
  switch (status) {
    case 'ACTIVE':
      return '정상';
    case 'INACTIVE':
      return '비활성';
    case 'WITHDRAWN':
      return '탈퇴';
    default:
      return status;
  }
}
