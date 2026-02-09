import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { PaymentOptionsService } from './payment-options.service';
import { AuthGuard } from 'src/guards/auth/auth.guard';
import { PaymentOptionsDto } from './dto/paymentOption.dto';
import { ConfirmCheckoutDto } from './dto/confirmPaymentOption.dto';

@Controller('checkout')
export class PaymentOptionsController {
  constructor(private readonly paymentOptionsService: PaymentOptionsService) {}

  // ## For Confirming Neccesary things to proceed
  // Get-Route /checkout/payment-options?type=BUY_NOW&productId=xxx
  // Get-Route /checkout/payment-options?type=CART
  @UseGuards(AuthGuard)
  @Post('payment-options')
  getPaymentOptions(@Req() req, @Body() dto: PaymentOptionsDto) {
    return this.paymentOptionsService.getPaymentOptions(req.user.id, dto);
  }

  // ## For Confirming all thing and saving
  // Post-Route /checkout/confirm
  @UseGuards(AuthGuard)
  @Post('confirm')
  async confirmCheckout(@Req() req, @Body() dto: ConfirmCheckoutDto) {
    return this.paymentOptionsService.confirmCheckout(req.user.id, dto);
  }
}
