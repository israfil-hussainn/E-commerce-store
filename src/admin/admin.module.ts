import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { User } from 'src/auth/user.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from 'src/product/product.entity';
import { Payment } from 'src/payment/payment.entity';
import { Cart } from 'src/cart/cart.entity';
import { Address } from 'src/address/address.entity';
import { Review } from 'src/review/review.entity';
import { Profile } from 'src/profile/profile.entity';

@Module({
  imports: [
    // Taking User DB fields, Address Fields, Product Fields, Cart Fields, Review Fields, Profile Fields
    TypeOrmModule.forFeature([User, Product, Payment, Cart, Address, Review, Profile])
  ],
  controllers: [AdminController],
  providers: [AdminService]
})
export class AdminModule {}