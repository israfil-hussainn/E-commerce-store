import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { AuthGuard } from 'src/guards/auth/auth.guard';
import { RolesGuard } from 'src/guards/roles/roles.guard';
import { Role, Roles } from 'src/auth/userTypes';
import { CreateUserDto } from './createUser.dto';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // ## Creating User By Admin --
  // Post-Route:- /admin/create-user
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.Admin)
  @Post('create-user')
  createUser(@Body() dto: CreateUserDto) {
    return this.adminService.createUser(dto);
  }

  // ## Deleting User By UserId
  // Delete-Route:- /admin/delete-account/userId
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.Admin)
  @Delete('delete-account/:accountId')
  async deleteAcc(@Param('accountId') accountId: string) {
    const account = await this.adminService.deleteAccount(accountId);
    return account;
  }

  // ## Finding User Details like this --
  // Get-Route:- /admin/users?search=ali,
  // Get-Route:- /admin/users?role=vendor,
  // Get-Route:- /admin/users?search=gmail&role=user,
  // Get-Route:- /admin/users?page=2&limit=5
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.Admin)
  @Get('users')
  getUsers(
    @Query('search') search?: string,
    @Query('role') role?: string,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.adminService.getUsers({
      search,
      role,
      page: Number(page),
      limit: Number(limit),
    });
  }

  // Fetch Payment Details --
  // Get-Route:-  /admin/stats?startDate=2026-02-06&endDate=2026-02-08
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.Admin)
  @Get('stats')
  getStats(@Query('startDate') start: string, @Query('endDate') end: string) {
    const startDate = new Date(start);
    const endDate = new Date(end);
    return this.adminService.getPaymentStats(startDate, endDate);
  }
}
