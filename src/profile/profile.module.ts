import { Module } from '@nestjs/common';
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Profile } from './profile.entity';
import { User } from 'src/auth/user.entity';
import { CloudinaryModule } from 'src/cloudinary/cloudinary.module';
import { Payment } from 'src/payment/payment.entity';

@Module({
  imports:[
    TypeOrmModule.forFeature([Profile,User,Payment]),
    CloudinaryModule
  ],
  controllers: [ProfileController],
  providers: [ProfileService]
})
export class ProfileModule {}
