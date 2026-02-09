import { Controller, Param, Patch, Req, UseGuards } from '@nestjs/common';
import { DeliveryService } from './delivery.service';
import { Role, Roles } from 'src/auth/userTypes';
import { AuthGuard } from 'src/guards/auth/auth.guard';
import { RolesGuard } from 'src/guards/roles/roles.guard';

@Controller('delivery')
export class DeliveryController {
  constructor(private readonly deliveryService: DeliveryService) {}

  // ## Payment Confirmation Not yet ready
  // Post-Route:- /delivery/paymentId
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.Delivery)
  @Patch(':paymentId')
  confirmCod(@Param('paymentId') paymentId: string, @Req() req) {
    return this.deliveryService.confirmCodPayment(paymentId, req.user.id);
  }
}
    