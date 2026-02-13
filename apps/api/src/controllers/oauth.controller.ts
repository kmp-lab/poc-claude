import { Controller, Get, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import type { ConfigService } from '@nestjs/config';
import type { AuthService } from '../services/auth.service';
import type { UserService } from '../services/user.service';
import { AuthProvider } from '@beeoutbounder/shared';

@Controller('auth/oauth')
export class OAuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService,
    private readonly config: ConfigService,
  ) {}

  @Get('kakao/callback')
  async kakaoCallback(@Query('code') code: string, @Res() res: Response) {
    try {
      // TODO: Exchange code for access token with Kakao API
      // const kakaoToken = await this.exchangeKakaoCode(code);
      // const kakaoUser = await this.getKakaoUser(kakaoToken);

      // Placeholder: Return a redirect with info
      const webUrl = this.config.get<string>('WEB_URL', 'http://localhost:3000');
      res.redirect(`${webUrl}/login?error=oauth_not_implemented&provider=kakao`);
    } catch {
      const webUrl = this.config.get<string>('WEB_URL', 'http://localhost:3000');
      res.redirect(`${webUrl}/login?error=oauth_failed&provider=kakao`);
    }
  }

  @Get('google/callback')
  async googleCallback(@Query('code') code: string, @Res() res: Response) {
    try {
      // TODO: Exchange code for access token with Google API
      // const googleToken = await this.exchangeGoogleCode(code);
      // const googleUser = await this.getGoogleUser(googleToken);

      // Placeholder: Return a redirect with info
      const webUrl = this.config.get<string>('WEB_URL', 'http://localhost:3000');
      res.redirect(`${webUrl}/login?error=oauth_not_implemented&provider=google`);
    } catch {
      const webUrl = this.config.get<string>('WEB_URL', 'http://localhost:3000');
      res.redirect(`${webUrl}/login?error=oauth_failed&provider=google`);
    }
  }
}
