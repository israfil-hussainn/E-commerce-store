import {
  Controller,
  Post,
  Body,
  Get,
  Request,
  UseGuards,
  Delete,
  Param,
  Patch,
  Req,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { registerDto } from './dto/register.dto';
import { loginDto } from './dto/login.dto';
import { AuthGuard } from 'src/guards/auth/auth.guard';
import { updateEmailDto } from './dto/update-email.dto';
import { updatePasswordDto } from './dto/update-password.dto';
import { forgotPasswordDto } from './dto/forgot-password.dto';
import { resetPasswordDto } from './dto/reset-password.dto';
import { AuthGuard as AuthGuards } from '@nestjs/passport';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // ## Registering User --
  // Post-Route:- /auth/register
  @Post('register')
  async registerUser(@Body() registerUserDto: registerDto) {
    const user = await this.authService.createUser(registerUserDto);
    return user;
  }

  // ## Verifying User OTP --
  // Post-Route:- /auth/verify-otp/:otp
  @Post('verify-otp/:otp')
  async verifyOtp(@Param('otp') otp: string) {
    return this.authService.verifyOtp(otp);
  }

  // ## Logining User  --
  // Post-Route:- /auth/login
  @Post('login')
  async loginUser(@Body() loginUserDto: loginDto) {
    const user = await this.authService.loginUser(loginUserDto);
    return user;
  }

  // ## Getting new Access Token of User  --
  // Post-Route:- /auth/refresh
  @Post('refresh')
  async refresh(
    @Body('userId') userId: string,
    @Body('refresh_token') refreshToken: string,
  ) {
    return this.authService.refreshToken(userId, refreshToken);
  }

  // ## Updating User Email  --
  // Post-Route:- /auth/update-email
  @UseGuards(AuthGuard)
  @Post('update-email')
  async updateEmail(@Request() req, @Body() newEmailDto: updateEmailDto) {
    const userId = req.user.id;
    const result = await this.authService.updateEmail(userId, newEmailDto);
    return result;
  }

  // ## Updating User Password  --
  // Post-Route:- /auth/update-password
  @UseGuards(AuthGuard)
  @Post('update-password')async updatePassword(@Request() req, @Body() updatePasswordDto: updatePasswordDto,){
    const userId = req.user.id;
    const result = await this.authService.updatePassword(userId,updatePasswordDto,);
    return result;
  }

  // ## Updating User Password  --
  // Post-Route:- /auth/update-password
  @UseGuards(AuthGuard)
  @Post('logout')
  async logout(@Request() req) {
    const userId = req.user.id;
    const result = await this.authService.logout(userId);
    return result;
  }

  // ## Forgot Password  --
  // Post-Route:- /auth/forgot-password
  @Post('forgot-password')
  async forgotPassword(@Body() forgotPasswordDto: forgotPasswordDto) {
    return this.authService.forgotPassword(forgotPasswordDto);
  }

  // ## Reseting Password  --
  // Post-Route:- /auth/reset-password/:resetToken/:email
  @Post('reset-password/:resetToken/:email')
  async resetPassword(
    @Param('resetToken') resetToken: string,
    @Param('email') email: string,
    @Body() resetPasswordDto: resetPasswordDto,
  ) {
    return this.authService.resetPassword(resetToken, email, resetPasswordDto);
  }

  // ## Deleting Account  --
  // Delete-Route:- /auth/delete-account
  @UseGuards(AuthGuard)
  @Delete('delete-account')
  async deleteAcc(@Request() req) {
    const userId = req.user.id;
    const account = await this.authService.deleteAccount(userId);
    return account;
  }

  
  // ## Updating Account Role  --
  // Patch-Route:- /auth/convert-to-vendor
  @UseGuards(AuthGuard)
  @Patch('convert-to-vendor')
  async convertToVendor(@Param('id') id: string) {
    return this.authService.convertToVendor(id);
  }

  // ## Google Login
  // Get-Route:- /auth/google
  @UseGuards(AuthGuards('google'))
  @Get('google')
  googleAuth() {}

  // ## Google Login Redirect
  // Get-Route:- /auth/google/redirect
  @Get('google/redirect')
  @UseGuards(AuthGuards('google'))
  googleRedirect(@Req() req) {
    return this.authService.login(req.user);
  }
}
