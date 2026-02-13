import { Injectable } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';

export interface TokenPayload {
  id: string;
  type: 'user' | 'admin';
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  private readonly jwtSecret: string;
  private readonly jwtRefreshSecret: string;
  private readonly accessTokenExpiry: string;
  private readonly refreshTokenExpiry: string;
  private readonly saltRounds = 12;

  constructor(private readonly config: ConfigService) {
    this.jwtSecret = this.config.get<string>('JWT_SECRET', 'dev-jwt-secret-change-in-production');
    this.jwtRefreshSecret = this.config.get<string>(
      'JWT_REFRESH_SECRET',
      'dev-jwt-refresh-secret-change-in-production',
    );
    this.accessTokenExpiry = '15m';
    this.refreshTokenExpiry = '7d';
  }

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.saltRounds);
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  generateTokens(payload: TokenPayload): TokenPair {
    const accessToken = jwt.sign(payload, this.jwtSecret, {
      expiresIn: this.accessTokenExpiry as jwt.SignOptions['expiresIn'],
    });
    const refreshToken = jwt.sign(payload, this.jwtRefreshSecret, {
      expiresIn: this.refreshTokenExpiry as jwt.SignOptions['expiresIn'],
    });
    return { accessToken, refreshToken };
  }

  verifyAccessToken(token: string): TokenPayload {
    return jwt.verify(token, this.jwtSecret) as TokenPayload;
  }

  verifyRefreshToken(token: string): TokenPayload {
    return jwt.verify(token, this.jwtRefreshSecret) as TokenPayload;
  }

  generatePasswordResetToken(userId: string): string {
    return jwt.sign({ id: userId, purpose: 'password-reset' }, this.jwtSecret, {
      expiresIn: '1h',
    });
  }

  verifyPasswordResetToken(token: string): { id: string; purpose: string } {
    return jwt.verify(token, this.jwtSecret) as { id: string; purpose: string };
  }
}
