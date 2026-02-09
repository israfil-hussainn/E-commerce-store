import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { registerDto } from './dto/register.dto';
import { loginDto } from './dto/login.dto';
import bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { SignOptions } from 'jsonwebtoken';
import { updateEmailDto } from './dto/update-email.dto';
import { updatePasswordDto } from './dto/update-password.dto';
import { forgotPasswordDto } from './dto/forgot-password.dto';
import * as crypto from 'crypto';
import { resetPasswordDto } from './dto/reset-password.dto';
import { MailService } from 'src/mail/mail.service';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../redis/redis.module';
import { Role } from 'src/auth/userTypes';

@Injectable()
export class AuthService {
  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
  ) {}

  // ## Extracting name, email and googleid from google and save in UserDB and mailing them
  async validateGoogleUser(details: {
    email: string;
    name: string;
    googleId: string;
  }) {
    try {
      let user = await this.userRepository.findOne({
        where: { email: details.email },
      });

      if (!user) {
        user = this.userRepository.create({
          email: details.email,
          name: details.name,
          googleId: details.googleId,
          provider: 'google',
        });
        await this.userRepository.save(user);
        await this.mailService.sendWelcomeEmail(user.email, user.name);
      }

      return user;
    } catch (error) {
      throw new BadRequestException('Failed to validate Google user');
    }
  }

  // ## For login with Google
  login(user: User) {
    try {
      const payload = {
        sub: user.id,
        email: user.email,
      };

      return {
        accessToken: this.jwtService.sign(payload),
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          provider: user.provider,
        },
      };
    } catch (error) {
      throw new BadRequestException('Failed to validate Google user');
    }
  }

  // ## Creating User and keep data in redis and setting rate limiting in this and send otp via mail
  async createUser(registerUserDTO: registerDto): Promise<{ message: string }> {
    try {
      const { name, email, password } = registerUserDTO;

      const existingUser = await this.userRepository.findOne({
        where: { email },
      });
      if (existingUser) {
        throw new ConflictException('Email already exists');
      }

      const cooldownKey = `otp:cooldown:${email}`;
      const cooldown = await this.redis.get(cooldownKey);

      if (cooldown) {
        throw new BadRequestException(
          'Please wait 3 minutes before requesting OTP again.',
        );
      }

      const countKey = `otp:count:${email}`;
      const count = await this.redis.incr(countKey);

      if (count === 1) {
        await this.redis.expire(countKey, 10800); // 3 hours = 10800 seconds
      }

      if (count > 5) {
        throw new BadRequestException(
          'Too many OTP requests. Try again after 3 hours.',
        );
      }

      const hash = await bcrypt.hash(password, 10);

      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      console.log('Generated OTP:', otp);

      await this.redis.set(
        `signup:${email}`,
        JSON.stringify({
          name,
          email,
          passwordHash: hash,
          otp,
        }),
        'EX',
        600,
      );

      await this.redis.set(`otp:${otp}`, email, 'EX', 600);
      await this.redis.set(cooldownKey, '1', 'EX', 180);

      const myOtp = await this.mailService.sendOTPEmail(email, name, otp);
      console.log('OTP email sent In Service:', myOtp);

      return {
        message: 'OTP sent successfully. Please verify within 10 minutes.',
      };
    } catch (error) {
      console.error('Error in createUser:', error);
      throw new BadRequestException('Failed to create user');
    }
  }

  // ## Verify Otp and save in User DB and send mail
  async verifyOtp(otp: string) {
    try {
      const email = await this.redis.get(`otp:${otp}`);

      const countKey = `otp:count:${email}`;
      const count = await this.redis.incr(countKey);

      if (count === 1) {
        await this.redis.expire(countKey, 600);
      }

      if (count > 10) {
        throw new BadRequestException(
          'Too many OTP Verification requests. Try again after 10 Minutes.',
        );
      }

      if (!email) {
        throw new BadRequestException('OTP expired or invalid');
      }

      const data = await this.redis.get(`signup:${email}`);
      if (!data) {
        throw new BadRequestException('OTP expired or invalid');
      }

      const parsed = JSON.parse(data);

      if (parsed.otp !== otp) {
        throw new BadRequestException('Incorrect OTP');
      }

      const user = this.userRepository.create({
        name: parsed.name,
        email: parsed.email,
        password: parsed.passwordHash,
      });

      await this.userRepository.save(user);

      const payload = { sub: user.id, role: user.role, email: user.email };
      const accessToken = await this.jwtService.signAsync(payload);
      const refreshToken = await this.jwtService.signAsync(payload, {
        secret: process.env.REFRESH_TOKEN,
        expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN,
      } as SignOptions);
      const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
      const now = new Date();
      const refreshTokenExpiresAt = new Date(
        now.getTime() + Number(process.env.SEVEN_DAYS_MS),
      );

      Object.assign(user, {
        hashedRefreshToken,
        refreshTokenExpiresAt,
        lastUsedAt: now,
      });

      await this.userRepository.save(user);
      await this.redis.del(`otp:${otp}`);
      await this.redis.del(`signup:${email}`);
      await this.mailService.sendWelcomeEmail(user.email, user.name);

      return { message: 'Signup successful!', accessToken, refreshToken };
    } catch (error) {
      throw new BadRequestException('Failed to verify OTP');
    }
  }

  // ## Login into the account of User
  async loginUser(
    loginUserDto: loginDto,
  ): Promise<{ message: string; accessToken: string; refreshToken: string }> {
    try {
      // Find user by email
      const user = await this.userRepository.findOne({
        where: { email: loginUserDto.email },
      });
      if (!user) throw new NotFoundException('Email does not exist');

      // Check password
      const isPasswordValid = await bcrypt.compare(
        loginUserDto.password,
        user.password,
      );
      if (!isPasswordValid)
        throw new UnauthorizedException('Password is wrong');

      const payload = { sub: user.id, role: user.role, email: user.email };

      // Generate access token
      const accessToken = await this.jwtService.signAsync(payload);

      // Generate refresh token
      const refreshToken = await this.jwtService.signAsync(payload, {
        secret: process.env.REFRESH_TOKEN,
        expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN,
      } as SignOptions);

      // Hash refresh token before saving
      const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);

      const now = new Date();
      const refreshTokenExpiresAt = new Date(
        now.getTime() + Number(process.env.SEVEN_DAYS_MS),
      );

      // Save tokens & expiry in DB
      await this.userRepository.update(user.id, {
        hashedRefreshToken,
        refreshTokenExpiresAt,
        lastUsedAt: now,
      });

      return {
        message: 'Logged in Successfully...',
        accessToken: accessToken,
        refreshToken: refreshToken,
      };
    } catch (error) {
      throw new BadRequestException('Failed to login');
    }
  }

  // ## Creating refresh token that user will continue their journey without login intruption
  async refreshToken(id: string, providedRefreshToken: string) {
    try {
      const user = await this.userRepository.findOne({ where: { id } });
      if (!user || !user.hashedRefreshToken)
        throw new UnauthorizedException('Invalid refresh token');

      const isValid = await bcrypt.compare(
        providedRefreshToken,
        user.hashedRefreshToken,
      );
      if (!isValid) throw new UnauthorizedException('Invalid refresh token');

      const now = new Date();
      if (user.refreshTokenExpiresAt && now > user.refreshTokenExpiresAt) {
        throw new UnauthorizedException('Session expired');
      }

      const payload = { sub: user.id, role: user.role };

      const newAccessToken = await this.jwtService.signAsync(payload);

      const newRefreshToken = await this.jwtService.signAsync(payload, {
        secret: process.env.REFRESH_TOKEN,
        expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN,
      } as SignOptions);

      const newHashedToken = await bcrypt.hash(newRefreshToken, 10);
      const newExpiry = new Date(
        now.getTime() + Number(process.env.SEVEN_DAYS_MS),
      );

      await this.userRepository.update(user.id, {
        hashedRefreshToken: newHashedToken,
        refreshTokenExpiresAt: newExpiry,
        lastUsedAt: now,
      });

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (error) {
      throw new BadRequestException('Failed to refresh token');
    }
  }

  // ## Logout the User
  async logout(id: string): Promise<{ message: string }> {
    try {
      const user = await this.userRepository.findOne({ where: { id } });
      if (!user) {
        throw new NotFoundException('User not found');
      }
      await this.userRepository.update(id, {
        hashedRefreshToken: 'null',
        refreshTokenExpiresAt: new Date(0),
      });
      return { message: 'Logged out successfully' };
    } catch (error) {
      throw new BadRequestException('Failed to logout');
    }
  }

  // ## Updating email with new Email
  async updateEmail(
    id: string,
    newEmailDto: updateEmailDto,
  ): Promise<{ message: string }> {
    try {
      const user = await this.userRepository.findOne({ where: { id } });
      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Check if the new email is already in use
      const existingUser = await this.userRepository.findOne({
        where: { email: newEmailDto.newEmail },
      });
      if (existingUser) {
        throw new ConflictException('Email already in use');
      }

      await this.userRepository.update(id, { email: newEmailDto.newEmail });
      return { message: 'Email updated successfully' };
    } catch (error) {
      throw new BadRequestException('Failed to update email');
    }
  }

  // ## Updating password after validating old Password
  async updatePassword(
    id: string,
    updatePasswordDto: updatePasswordDto,
  ): Promise<{ message: string }> {
    try {
      const user = await this.userRepository.findOne({ where: { id } });
      if (!user) {
        throw new NotFoundException('User not found');
      }

      const isOldPasswordValid = await bcrypt.compare(
        updatePasswordDto.oldPassword,
        user.password,
      );
      if (!isOldPasswordValid) {
        throw new UnauthorizedException('Old password is incorrect');
      }

      const hashedNewPassword = await bcrypt.hash(
        updatePasswordDto.newPassword,
        10,
      );
      await this.userRepository.update(id, { password: hashedNewPassword });
      return { message: 'Password updated successfully' };
    } catch (error) {
      throw new BadRequestException('Failed to update password');
    }
  }

  // ## Deleting User Account
  async deleteAccount(id: string): Promise<{ message: string }> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    await this.userRepository.delete(id);
    return { message: 'Account deleted successfully' };
  }

  // ## Forgot User Password with rate limiting
  async forgotPassword(
    forgotPasswordDto: forgotPasswordDto,
  ): Promise<{ message: string; url: string }> {
    try {
      const user = await this.userRepository.findOne({
        where: { email: forgotPasswordDto.email },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      const cooldownKey = `otp:cooldown:${forgotPasswordDto.email}`;
      const cooldown = await this.redis.get(cooldownKey);

      if (cooldown) {
        throw new BadRequestException(
          'Please wait 3 minutes before requesting OTP again.',
        );
      }

      const countKey = `otp:count:${forgotPasswordDto.email}`;
      const count = await this.redis.incr(countKey);

      if (count === 1) {
        // First attempt → set 3 hours expiry
        await this.redis.expire(countKey, 10800);
      }

      if (count > 5) {
        throw new BadRequestException(
          'Too many OTP requests. Try again after 3 hours.',
        );
      }

      const resetToken = crypto.randomBytes(32).toString('hex');

      await this.redis.set(`forgot:${resetToken}`, user.email, 'EX', 15 * 60);

      const resetPasswordUrl = `${process.env.FRONTEND_URL}/auth/reset-password/${resetToken}/${user.email}`;

      await this.redis.set(cooldownKey, '1', 'EX', 180);

      await this.mailService.sendForgotPasswordEmail(
        user.email,
        resetPasswordUrl,
      );

      return {
        message: 'Password reset link has been sent to your email',
        url: resetPasswordUrl,
      };
    } catch (error) {
      throw new BadRequestException('Failed to initiate password reset');
    }
  }

  // ## resetting User Password
  async resetPassword(
    resetToken: string,
    email: string,
    resetPasswordDto: resetPasswordDto,
  ): Promise<{ message: string }> {
    try {
      const storedEmail = await this.redis.get(`forgot:${resetToken}`);

      if (!storedEmail) {
        throw new UnauthorizedException(
          'Invalid or expired password reset token',
        );
      }

      if (storedEmail !== email) {
        throw new UnauthorizedException('Invalid password reset request');
      }

      const user = await this.userRepository.findOne({ where: { email } });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      user.password = await bcrypt.hash(resetPasswordDto.newPassword, 10);
      await this.userRepository.save(user);

      await this.redis.del(`forgot:${resetToken}`);

      return { message: 'Password has been reset successfully' };
    } catch (error) {
      throw new BadRequestException('Failed to reset password');
    }
  }

  // ## Converting User to vendor
  async convertToVendor(id: string): Promise<{ message: string }> {
    try {
      const user = await this.userRepository.findOne({ where: { id } });

      if (!user) {
        throw new NotFoundException('User not found');
      }
      if (user.role === Role.Vendor) {
        return { message: 'User is already a vendor' };
      }
      if (user.role === Role.Admin) {
        throw new BadRequestException('Admin cannot be converted to vendor');
      }
      user.role = Role.Vendor;
      await this.userRepository.save(user);

      return { message: 'User role updated to vendor successfully' };
    } catch (error) {
      throw new BadRequestException('Failed to convert user to vendor');
    }
  }
}
