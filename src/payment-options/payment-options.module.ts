import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentOptionsService } from './payment-options.service';
import { Profile } from 'src/profile/profile.entity';
import { Address } from 'src/address/address.entity';
import { User } from 'src/auth/user.entity';
import { RedisModule } from 'src/redis/redis.module';
import { Product } from 'src/product/product.entity';
import { Cart } from 'src/cart/cart.entity';
import { PaymentOptionsController } from './payment-options.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Profile, Address, User, Product, Cart]),
    RedisModule,
  ],
  controllers: [PaymentOptionsController],
  providers: [PaymentOptionsService],
})
export class PaymentOptionsModule {}
