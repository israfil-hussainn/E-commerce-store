import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Request } from 'express';
import { User } from 'src/auth/user.entity';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
  ) {}

  // ## Implementing Auth Session it is Authorised or not
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractTokenFromHeader(request);
    if (!token) throw new UnauthorizedException('No token provided');

    try {
      const payload: any = await this.jwtService.verifyAsync(token, {
        secret: process.env.ACCESS_TOKEN,
      });

      const user = await this.userRepository.findOne({
        where: { id: payload.sub },
      });
      if (!user || !user.hashedRefreshToken)
        throw new UnauthorizedException('Invalid session');

      const now = new Date();
      if (user.refreshTokenExpiresAt && now > user.refreshTokenExpiresAt) {
        throw new UnauthorizedException('Session expired');
      }

      const newExpiry = new Date(
        now.getTime() + Number(process.env.SEVEN_DAYS_MS),
      );
      await this.userRepository.update(user.id, {
        lastUsedAt: now,
        refreshTokenExpiresAt: newExpiry,
      });

      request['user'] = { id: user.id, role: user.role, email: user.email };
      return true;
    } catch (err) {
      throw new UnauthorizedException(err.message || 'Unauthorized');
    }
  }

    // ## Requesting Authorisation Token
  private extractTokenFromHeader(request: Request): string | undefined {
    const authHeader = request.headers['authorization'];
    if (!authHeader) return undefined;
    const [type, token] = authHeader.split(' ');
    return type === 'Bearer' ? token : undefined;
  }
}
