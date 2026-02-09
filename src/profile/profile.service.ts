import { BadRequestException, Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Profile } from './profile.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { AddProfileDto } from './dto/addProfile.dto';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { AddProfileVendorDto } from './dto/addProfileVendor.dto';
import { Payment } from 'src/payment/payment.entity';

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(Profile)
    private readonly profileRepository: Repository<Profile>,
    private readonly CloudinaryService: CloudinaryService,
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
  ) {}

  // ## Updating and creating User and vendor Profile with images
  async saveOrUpdateProfile(
    userId: string,
    dto: AddProfileDto,
    avatarFile?: Express.Multer.File,
  ): Promise<{ message: string; profile: Profile }> {
    let profile = await this.profileRepository.findOne({ where: { userId } });

    if (!profile) {
      profile = this.profileRepository.create({ userId });
    }

    // ✅ Sirf allowed fields update
    profile.phoneNumber = dto.phoneNumber ?? profile.phoneNumber;
    profile.secondaryPhoneNumber =
      dto.secondaryPhoneNumber ?? profile.secondaryPhoneNumber;
    profile.upiId = dto.upiId ?? profile.upiId;
    profile.description = dto.description ?? profile.description;

    try {
      if (avatarFile) {
        if (profile.avatarPublicId) {
          await this.CloudinaryService.deleteImage(profile.avatarPublicId);
        }

        const folderName = `${this.profileRepository.metadata.tableName}/${userId}`;
        const result = await this.CloudinaryService.uploadImage(
          avatarFile,
          folderName,
        );

        profile.avatarUrl = result[0].secure_url;
        profile.avatarPublicId = result[0].public_id;
      }

      await this.profileRepository.save(profile);

      return {
        message: 'Profile Saved Successfully',
        profile,
      };
    } catch (error) {
      throw new BadRequestException(error.message || 'Failed to save profile');
    }
  }

  // ## Updating and creating vendor Profile with images
  async saveOrUpdateVendorProfile(
    userId: string,
    dto: AddProfileVendorDto,
    bankPassbookFile?: Express.Multer.File,
  ): Promise<{ message: string; profile: Profile }> {
    let profile = await this.profileRepository.findOne({ where: { userId } });

    if (!profile) {
      profile = this.profileRepository.create({ userId });
    }

    // ✅ Only vendor business fields update
    profile.businessName = dto.businessName ?? profile.businessName;
    profile.gstNumber = dto.gstNumber ?? profile.gstNumber;
    profile.panCardNumber = dto.panCardNumber ?? profile.panCardNumber;
    profile.accountHolderName =
      dto.accountHolderName ?? profile.accountHolderName;
    profile.bankAccountNumber =
      dto.bankAccountNumber ?? profile.bankAccountNumber;
    profile.bankIFSCCode = dto.bankIFSCCode ?? profile.bankIFSCCode;

    try {
      if (bankPassbookFile) {
        if (profile.bankPassbookPublicId) {
          await this.CloudinaryService.deleteImage(
            profile.bankPassbookPublicId,
          );
        }

        const folderName = `${this.profileRepository.metadata.tableName}/${userId}`;
        const result = await this.CloudinaryService.uploadImage(
          bankPassbookFile,
          folderName,
        );

        profile.bankPassbookUrl = result[0].secure_url;
        profile.bankPassbookPublicId = result[0].public_id;
      }

      await this.profileRepository.save(profile);

      return {
        message: 'Vendor Profile Saved Successfully',
        profile,
      };
    } catch (error) {
      throw new BadRequestException(
        error.message || 'Failed to save vendor profile',
      );
    }
  }

  // ## fetching all Ordered Products by User
  async OrderedProfile(
    userId: string,
  ): Promise<{ message: string; OrderedProducts: Payment[] }> {
    try {
      const products = await this.paymentRepository.find({
        where: {
          userId: userId,
        },
      });
      return {
        message: 'Ordered Products retrieved successfully',
        OrderedProducts: products,
      };
    } catch (error) {
      throw new BadRequestException(
        error.message || 'Failed to fetch ordered profiles',
      );
    }
  }

  // ## Get all profile details of User 
  async getProfile(
    userId: string,
  ): Promise<{ message: string; profiles: Profile[] }> {
    try {
      const profiles = await this.profileRepository.find({
        where: {
          userId: userId,
        },
      });
      if (!profiles || profiles.length === 0) {
        throw new BadRequestException('Failed to Fetch Profile');
      }
      return {
        message: 'Profile(s) Fetched Successfully...',
        profiles: profiles,
      };
    } catch (error) {
      throw new BadRequestException(error.message || 'Failed to Fetch Profile');
    }
  }
}
