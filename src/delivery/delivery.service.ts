import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Payment, PaymentStatus } from 'src/payment/payment.entity';
import { Repository } from 'typeorm';

@Injectable()
export class DeliveryService {
  constructor(
    @InjectRepository(Payment)
    private readonly PaymentRepository: Repository<Payment>,
  ) {}

  // ## Not Ready yet Confirmation of Payments
  async confirmCodPayment(paymentId: string, deliveryBoyId: string) {
   try {
     const payment = await this.PaymentRepository.findOne({
      where: { paymentId },
    });
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    if (payment.status !== 'PENDING') {
      throw new BadRequestException('Payment already processed');
    }
    if (payment.deliveryInfo?.paymentMethod !== 'COD') {
      throw new BadRequestException('This is not a COD payment');
    }
    payment.status = PaymentStatus.SUCCESS;
    await this.PaymentRepository.save(payment);
    return {
      message: 'COD Payment confirmed successfully',
      paymentId: payment.paymentId,
      status: payment.status,
    };
   } catch (error) {
     throw new BadRequestException('Failed to confirm COD payment');
   }
  }
}
