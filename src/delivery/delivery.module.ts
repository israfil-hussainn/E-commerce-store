import { Module } from '@nestjs/common';
import { DeliveryService } from './delivery.service';
import { DeliveryController } from './delivery.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/auth/user.entity';
import { Payment } from 'src/payment/payment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Payment])
  ],
  providers: [DeliveryService],
  controllers: [DeliveryController]
})
export class DeliveryModule {}
