import { Module } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Payment } from './payment.entity';
import { Product } from 'src/product/product.entity';
import { User } from 'src/auth/user.entity';
import { MailModule } from 'src/mail/mail.module';
import { Cart } from 'src/cart/cart.entity';
import { RedisModule } from 'src/redis/redis.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Payment, Product, User, Cart]),
    MailModule,
    RedisModule,
  ],
  providers: [PaymentService],
  controllers: [PaymentController],
})
export class PaymentModule {}
