import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Patch,
  Request,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ProfileService } from './profile.service';
import { AuthGuard } from 'src/guards/auth/auth.guard';
import { AddProfileDto } from './dto/addProfile.dto';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { RolesGuard } from 'src/guards/roles/roles.guard';
import { Role, Roles } from 'src/auth/userTypes';
import { AddProfileVendorDto } from './dto/addProfileVendor.dto';

// ## make restriction on media Uploading
const allowedImageExt = ['png', 'jpg', 'jpeg', 'webp'];

const fileFilter = (req, file, callback) => {
  const ext = file.originalname.split('.').pop().toLowerCase();

  if (allowedImageExt.includes(ext)) {
    return callback(null, true);
  }

  return callback(
    new BadRequestException(
      `Invalid file type: ${ext}. Allowed: ${[...allowedImageExt].join(', ')}`,
    ),
    false,
  );
};

@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  // ## Updating and setting profile of user and vendor
  // Patch-Route:- /profile
  @UseGuards(AuthGuard)
  @Patch()
  @UseInterceptors(
    FileFieldsInterceptor([{ name: 'avatar', maxCount: 1 }], {
      limits: { fileSize: 2 * 1024 * 1024 },
      fileFilter,
    }),
  )
  async saveOrUpdateProfile(
    @UploadedFiles() files: { avatar?: Express.Multer.File[] },
    @Body() dto: AddProfileDto,
    @Request() req,
  ) {
    const avatar = files?.avatar?.[0];

    return this.profileService.saveOrUpdateProfile(req.user.id, dto, avatar);
  }

  // ## Updating and setting profile of vendor
  // Patch-Route:- /profile/vendor
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.Vendor)
  @Patch('vendor')
  @UseInterceptors(
    FileFieldsInterceptor([{ name: 'bankPassbook', maxCount: 1 }], {
      limits: { fileSize: 2 * 1024 * 1024 },
      fileFilter,
    }),
  )
  async saveOrUpdateVendorProfile(
    @UploadedFiles() files: { bankPassbook?: Express.Multer.File[] },
    @Body() dto: AddProfileVendorDto,
    @Request() req,
  ) {
    const bankPassbook = files?.bankPassbook?.[0] || undefined;

    return this.profileService.saveOrUpdateVendorProfile(
      req.user.id,
      dto,
      bankPassbook,
    );
  }

  // ## Get all Ordered Products of User
  // Get-Route:- /profile/orders
  @UseGuards(AuthGuard)
  @Get('orders')
  async getProducts(@Request() req) {
    const userId = req.user.id;
    const result = await this.profileService.OrderedProfile(userId);
    return result;
  }

  // ## Get profile details all
  // Get-Route:- /profile
  @UseGuards(AuthGuard)
  @Get()
  async getProfile(@Request() req) {
    const userId = req.user.id;
    return await this.profileService.getProfile(userId);
  }
}
