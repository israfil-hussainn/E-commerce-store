import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-google-oauth20';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

// ## For Login and Signup with Google
@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(private readonly authService: AuthService) {
    super({
      clientID: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      callbackURL: process.env.GOOGLE_CALLBACK_URL as string,
      scope: ['email', 'profile'],
      passReqToCallback: true, 
    });
  }

  async validate(
    _req: any,
    _accessToken: string,
    _refreshToken: string,
    profile: any,
  ) {
    if (!profile) {
      throw new UnauthorizedException();
    }

    const email = profile.emails?.[0]?.value;
    const googleId = profile.id;
    const firstName = profile.name?.givenName ?? '';
    const lastName = profile.name?.familyName ?? '';

    if (!email || !googleId) {
      throw new UnauthorizedException();
    }

    const user = await this.authService.validateGoogleUser({
      email,
      name: `${firstName} ${lastName}`.trim(),
      googleId,
    });

    return user; 
  }
}
