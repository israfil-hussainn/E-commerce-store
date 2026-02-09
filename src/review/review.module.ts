import { Module } from '@nestjs/common';
import { ReviewController } from './review.controller';
import { ReviewService } from './review.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/auth/user.entity';
import { Product } from 'src/product/product.entity';
import { Review } from './review.entity';
import { CloudinaryModule } from 'src/cloudinary/cloudinary.module';
import { Address } from 'src/address/address.entity';
import { Payment } from 'src/payment/payment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Product, Review, Address, Payment]),
    CloudinaryModule,
  ],
  controllers: [ReviewController],
  providers: [ReviewService],
})
export class ReviewModule {}
