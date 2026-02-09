import {
  Controller,
  Post,
  Req,
  Res,
  UseGuards,
  Headers,
  Body,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { AuthGuard } from 'src/guards/auth/auth.guard';

@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  // ## Online Payment 
  // Post-Route:-  /payment/online
  @UseGuards(AuthGuard)
  @Post('online')
  async createOnline(@Req() req, @Body('sessionId') sessionId: string) {
    return this.paymentService.createOnlinePayment(req.user.id, sessionId);
  }

  // ## Cash On delivery Payment 
  // Post-Route:-  /payment/cod
  @UseGuards(AuthGuard)
  @Post('cod')
  async createCod(@Req() req, @Body('sessionId') sessionId: string) {
    return this.paymentService.createCodOrder(req.user.id, sessionId);
  }

  // Confirming Payment
  // Post-Route /payment/webhook
  @Post('webhook')
  async razorpayWebhook(
    @Req() req,
    @Headers('x-razorpay-signature') signature: string,
    @Res() res,
  ) {
    try {
      const rawBody: Buffer = req.body;

      const isValid = this.paymentService.verifySignature(rawBody, signature);

      if (!isValid) {
        return res.status(400).send('Invalid signature');
      }

      const event = JSON.parse(rawBody.toString());

      await this.paymentService.handleWebhook(event);

      return res.status(200).send({ status: 'ok' });
    } catch (err) {
      console.error('Webhook error:', err);
      return res.status(400).send({ status: 'error' });
    }
  }
}
