import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { Address } from 'src/address/address.entity';
import { Profile } from 'src/profile/profile.entity';
import { v4 as uuid } from 'uuid';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/auth/user.entity';
import Redis from 'ioredis';
import { REDIS_CLIENT } from 'src/redis/redis.module';
import { Product } from 'src/product/product.entity';
import { Cart } from 'src/cart/cart.entity';

@Injectable()
export class PaymentOptionsService {
  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Profile)
    private readonly profileRepository: Repository<Profile>,

    @InjectRepository(Address)
    private readonly addressRepository: Repository<Address>,

    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,

    @InjectRepository(Cart)
    private readonly cartRepository: Repository<Cart>,
  ) {}

  // ## Checking Required thingd for Paymenting like address, phone, products
  async getPaymentOptions(
    userId: string,
    data: {
      checkoutType: 'BUY_NOW' | 'CART';
      productId?: string;
    },
  ) {
    try {
      const user = await this.userRepository.findOne({ where: { id: userId } });
      if (!user) throw new BadRequestException('User not found');

      const profile = await this.profileRepository.findOne({
        where: { userId },
      });
      if (!profile?.phoneNumber) {
        throw new BadRequestException('Phone number not set');
      }

      const addresses = await this.addressRepository.find({
        where: { user: { id: userId } },
      });

      if (!addresses.length) {
        throw new BadRequestException('Add address to continue');
      }

      if (data.checkoutType === 'BUY_NOW') {
        if (!data.productId) {
          throw new BadRequestException('ProductId required');
        }

        const product = await this.productRepository.findOne({
          where: { productId: data.productId },
        });

        if (!product) throw new BadRequestException('Product not found');
        if (product.productStockQuantity < 1) {
          throw new BadRequestException('Product out of stock');
        }
      }

      if (data.checkoutType === 'CART') {
        const cartItems = await this.cartRepository.find({
          where: { user: { id: userId } },
        });

        if (!cartItems.length) {
          throw new BadRequestException('Cart is empty');
        }
      }

      const checkoutSessionId = uuid();

      const sessionData = {
        sessionId: checkoutSessionId,
        userId,
        checkoutType: data.checkoutType,
        productId: data.productId || null,
        phoneNumber: profile.phoneNumber,
        addresses,
        selectedAddress: null,
        paymentMethods: ['ONLINE', 'COD'],
        paymentMethod: null,
        status: 'INITIATED',
        createdAt: Date.now(),
      };

      await this.redis.set(
        `checkout:${checkoutSessionId}`,
        JSON.stringify(sessionData),
        'EX',
        600,
      );

      return {
        checkoutSessionId,
        phoneNumber: profile.phoneNumber,
        addresses,
        paymentMethods: ['ONLINE', 'COD'],
      };
    } catch (error) {
      return { status: 'error' };
    }
  }

  // ## Confirming Required thingd for Paymenting like address, phone, products
  async confirmCheckout(
    userId: string,
    data: {
      checkoutSessionId: string;
      selectedAddressId: string;
      paymentMethod: 'ONLINE' | 'COD';
    },
  ) {
    try {
      const sessionRaw = await this.redis.get(
        `checkout:${data.checkoutSessionId}`,
      );

      if (!sessionRaw) {
        throw new BadRequestException('Checkout session expired');
      }

      const session = JSON.parse(sessionRaw);

      if (session.userId !== userId) {
        throw new ForbiddenException('Invalid checkout session');
      }
      const selectedAddress = session.addresses.find(
        (addr) => addr.addressId === data.selectedAddressId,
      );

      if (!selectedAddress) {
        throw new BadRequestException('Invalid address selected');
      }

      if (!session.paymentMethods.includes(data.paymentMethod)) {
        throw new BadRequestException('Invalid payment method');
      }

      const updatedSession = {
        ...session,
        selectedAddress,
        paymentMethod: data.paymentMethod,
        status: 'CONFIRMED',
        confirmedAt: Date.now(),
      };

      await this.redis.set(
        `checkout:${data.checkoutSessionId}`,
        JSON.stringify(updatedSession),
        'EX',
        600,
      );

      if (data.paymentMethod === 'COD') {
        return {
          success: true,
          nextStep: 'COD_ORDER',
          checkoutSessionId: data.checkoutSessionId,
        };
      }

      return {
        success: true,
        nextStep: 'ONLINE_PAYMENT',
        checkoutSessionId: data.checkoutSessionId,
      };
    } catch (error) {
      return { status: 'error' };
    }
  }
}
