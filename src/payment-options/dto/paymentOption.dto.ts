import { IsEnum, IsOptional, IsUUID } from 'class-validator';

export enum CheckoutType {
  BUY_NOW = 'BUY_NOW',
  CART = 'CART',
}

export class PaymentOptionsDto {
  @IsEnum(CheckoutType)
  checkoutType: CheckoutType;
  
  @IsOptional()
  @IsUUID()
  productId?: string;
}
