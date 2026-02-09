import { Module } from '@nestjs/common';
import { AddressController } from './address.controller';
import { AddressService } from './address.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/auth/user.entity';
import { Address } from './address.entity';

@Module({
  imports:[
    // Taking User DB fields and Address Fields
    TypeOrmModule.forFeature([User,Address])
  ],
  controllers: [AddressController],
  providers: [AddressService]
})
export class AddressModule {}
