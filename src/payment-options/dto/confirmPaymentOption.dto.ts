import { IsEnum, IsUUID } from 'class-validator';

export enum PaymentMethod {
  ONLINE = 'ONLINE',
  COD = 'COD',
}

export class ConfirmCheckoutDto {
  @IsUUID()
  checkoutSessionId: string;

  @IsUUID()
  selectedAddressId: string;

  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;
}
