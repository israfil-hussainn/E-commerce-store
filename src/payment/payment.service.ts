import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Payment, PaymentStatus, PaymentType } from './payment.entity';
import { Repository } from 'typeorm';
import { Product } from 'src/product/product.entity';
import Razorpay from 'razorpay';
import * as crypto from 'crypto';
import { User } from 'src/auth/user.entity';
import { MailService } from 'src/mail/mail.service';
import { Cart } from 'src/cart/cart.entity';
import { REDIS_CLIENT } from 'src/redis/redis.module';
import Redis from 'ioredis';

export const instance = new Razorpay({
  key_id: process.env.TEST_KEY,
  key_secret: process.env.TEST_SECRET,
});

@Injectable()
export class PaymentService {
  @Inject(REDIS_CLIENT) private readonly redis: Redis;
  private webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,

    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,

    @InjectRepository(Cart)
    private cartRepository: Repository<Cart>,

    @InjectRepository(User)
    private userRepository: Repository<User>,
    private readonly mailService: MailService,
  ) {}

  // ## Creating Online Payment of User
  async createOnlinePayment(userId: string, sessionId: string) {
    try {
      const sessionRaw = await this.redis.get(`checkout:${sessionId}`);
    if (!sessionRaw) throw new BadRequestException('Checkout session expired');

    const session = JSON.parse(sessionRaw);

    if (session.userId !== userId) {
      throw new ForbiddenException('Invalid checkout session');
    }

    if (session.paymentMethod !== 'ONLINE') {
      throw new BadRequestException('Payment method is not ONLINE');
    }

    let amount = 0;
    let productId: string | undefined;
    const cartSnapshot: Payment['cartSnapshot'] = [];

    // ================= BUY NOW =================
    if (session.checkoutType === 'BUY_NOW') {
      const product = await this.productRepository.findOne({
        where: { productId: session.productId },
      });

      if (!product) throw new BadRequestException('Product not found');
      if (product.productStockQuantity < 1) {
        throw new BadRequestException('Product out of stock');
      }

      amount = Number(product.productPrice);
      productId = product.productId;
    }

    // ================= CART =================
    if (session.checkoutType === 'CART') {
      const cartItems = await this.cartRepository.find({
        where: { user: { id: userId } },
        relations: ['product'],
      });

      if (!cartItems.length) {
        throw new BadRequestException('Cart is empty');
      }

      for (const item of cartItems) {
        if (item.quantity > item.product.productStockQuantity) {
          throw new BadRequestException(
            `Only ${item.product.productStockQuantity} left for ${item.product.productName}`,
          );
        }

        amount += Number(item.product.productPrice) * item.quantity;

        cartSnapshot.push({
          productId: item.product.productId,
          name: item.product.productName,
          description: item.product.productDescription,
          price: Number(item.product.productPrice),
          quantity: item.quantity,
        });
      }
    }

    // ================= CREATE RAZORPAY ORDER =================
    const razorpayOrder = await instance.orders.create({
      amount: amount * 100,
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
    });

    // ================= SAVE PAYMENT =================
    const payment = new Payment();
    payment.userId = userId;
    payment.productId = productId;
    payment.amount = amount.toString();
    payment.status = PaymentStatus.PENDING;
    payment.type =
      session.checkoutType === 'BUY_NOW'
        ? PaymentType.BUY_NOW
        : PaymentType.CART;

    payment.razorpayOrderId = razorpayOrder.id;
    payment.cartSnapshot = cartSnapshot.length ? cartSnapshot : undefined;

    payment.deliveryInfo = {
      ...session.selectedAddress,
      phoneNumber: session.phoneNumber,
      paymentMethod: 'ONLINE',
    };

    await this.paymentRepository.save(payment);

    // ❗ optional → session delete (recommended)
    await this.redis.del(`checkout:${sessionId}`);

    return {
      success: true,
      orderId: razorpayOrder.id,
      amount,
      currency: 'INR',
      key: process.env.TEST_KEY,
    };
    } catch (error) {
      throw new BadRequestException('Failed to create online order');
    }
  }

  // ## Creating cash On Delivery Payment of User
  async createCodOrder(userId: string, sessionId: string) {
   try {
     const sessionRaw = await this.redis.get(`checkout:${sessionId}`);
    if (!sessionRaw) throw new BadRequestException('Checkout session expired');

    const session = JSON.parse(sessionRaw);

    if (session.userId !== userId) {
      throw new ForbiddenException('Invalid checkout session');
    }

    if (session.paymentMethod !== 'COD') {
      throw new BadRequestException('Payment method is not COD');
    }

    let amount = 0;
    let productId: string | undefined;
    const cartSnapshot: Payment['cartSnapshot'] = [];

    // ================= BUY NOW =================
    if (session.checkoutType === 'BUY_NOW') {
      const product = await this.productRepository.findOne({
        where: { productId: session.productId },
      });

      if (!product) throw new BadRequestException('Product not found');
      if (product.productStockQuantity < 1) {
        throw new BadRequestException('Product out of stock');
      }

      // 🔥 stock reduce immediately
      product.productStockQuantity -= 1;
      await this.productRepository.save(product);

      amount = Number(product.productPrice);
      productId = product.productId;
    }

    // ================= CART =================
    if (session.checkoutType === 'CART') {
      const cartItems = await this.cartRepository.find({
        where: { user: { id: userId } },
        relations: ['product'],
      });

      if (!cartItems.length) {
        throw new BadRequestException('Cart is empty');
      }

      for (const item of cartItems) {
        if (item.quantity > item.product.productStockQuantity) {
          throw new BadRequestException(
            `Only ${item.product.productStockQuantity} left for ${item.product.productName}`,
          );
        }

        // 🔥 stock reduce
        item.product.productStockQuantity -= item.quantity;
        await this.productRepository.save(item.product);

        amount += Number(item.product.productPrice) * item.quantity;

        cartSnapshot.push({
          productId: item.product.productId,
          name: item.product.productName,
          description: item.product.productDescription,
          price: Number(item.product.productPrice),
          quantity: item.quantity,
        });
      }

      // 🧹 clear cart
      await this.cartRepository.delete({ user: { id: userId } });
    }

    // ================= SAVE PAYMENT =================
    const payment = new Payment();
    payment.userId = userId;
    payment.productId = productId;
    payment.amount = amount.toString();
    payment.status = PaymentStatus.PENDING; // later admin marks delivered
    payment.type =
      session.checkoutType === 'BUY_NOW'
        ? PaymentType.BUY_NOW
        : PaymentType.CART;

    payment.cartSnapshot = cartSnapshot.length ? cartSnapshot : undefined;

    payment.deliveryInfo = {
      ...session.selectedAddress,
      phoneNumber: session.phoneNumber,
      paymentMethod: 'COD',
    };

    await this.paymentRepository.save(payment);

    await this.redis.del(`checkout:${sessionId}`);

    return {
      success: true,
      paymentMethod: 'COD',
      amount,
    };
   } catch (error) {
     throw new BadRequestException('Failed to create checkout session');
   }
  }

  // ## Veryfying Razorpay Signature
  verifySignature(body: Buffer, signature: string): boolean {
    try {
      const expectedSignature = crypto
      .createHmac('sha256', this.webhookSecret!)
      .update(body)
      .digest('hex');

    return expectedSignature === signature;
    } catch (error) {
      throw new BadRequestException('Failed to verify signature');
    }
  }

  // ## Creating Invoice of user and Sending after veryfying Payment
  async createInvoice(order: Payment) {
    try {
      const user = await this.userRepository.findOne({
        where: { id: order.userId },
      });
      if (!user) throw new Error('User not found');

      const lineItems: any[] = [];

      // ================= BUY NOW =================
      if (order.type === PaymentType.BUY_NOW) {
        const product = await this.productRepository.findOne({
          where: { productId: order.productId },
        });

        if (!product) throw new Error('Product not found');

        lineItems.push({
          name: (product.productName || 'Item').substring(0, 50),
          description: (product.productDescription || '').substring(0, 200),
          amount: Math.max(1, Math.round(Number(product.productPrice) * 100)),
          currency: 'INR',
          quantity: 1,
        });
      }

      // ================= CART =================
      if (order.type === PaymentType.CART) {
        if (!order.cartSnapshot?.length) {
          throw new Error('Cart snapshot missing');
        }

        for (const item of order.cartSnapshot) {
          const price = Number(item.price);
          const qty = Number(item.quantity);

          if (!price || price <= 0) {
            throw new Error(`Invalid price for ${item.name}`);
          }

          if (!qty || qty <= 0) {
            throw new Error(`Invalid quantity for ${item.name}`);
          }

          lineItems.push({
            name: String(item.name).substring(0, 50),
            description: String(item.description || '').substring(0, 200),
            amount: Math.round(price * 100),
            currency: 'INR',
            quantity: qty,
          });
        }

        if (!lineItems.length) {
          throw new Error('No line items');
        }
      }

      if (!lineItems.length) {
        throw new Error('No line items');
      }

      // ================= PHONE CLEAN =================
      let phone = order.deliveryInfo?.phoneNumber || '9999999999';
      phone = phone.replace(/\D/g, '').slice(-10);
      if (phone.length !== 10) phone = '9999999999';

      // ================= CUSTOMER =================
      const customer = await instance.customers.create({
        name: user.name || 'Customer',
        email: user.email || 'test@test.com',
        contact: phone,
      });

      // ================= INVOICE =================
      const invoice = await instance.invoices.create({
        type: 'invoice',
        customer_id: customer.id,
        line_items: lineItems,
        currency: 'INR',
        email_notify: 0,
        sms_notify: 0,
      });

      return invoice;
    } catch (err) {
      console.error('❌ INVOICE ERROR:', err);
      throw err;
    }
  }

  // Veryvying Paments and Sending Invoice to User
  async handleWebhook(event: any) {
    try {
      const eventType = event.event;
    const paymentData = event.payload?.payment?.entity;

    if (!paymentData?.order_id) return { status: 'ignored' };

    const order = await this.paymentRepository.findOne({
      where: { razorpayOrderId: paymentData.order_id },
    });

    if (!order) return { status: 'not_found' };

    // 🛑 duplicate protection
    if (order.status === PaymentStatus.SUCCESS) {
      return { status: 'already_processed' };
    }

    // ================= SUCCESS =================
    if (eventType === 'payment.captured') {
      try {
        // ✅ mark success
        order.status = PaymentStatus.SUCCESS;
        order.razorpayPaymentId = paymentData.id;
        await this.paymentRepository.save(order);

        // ✅ create invoice FIRST
        const invoice = await this.createInvoice(order);
        order.invoiceUrl = invoice?.short_url ?? '';
        await this.paymentRepository.save(order);

        // ✅ send mail
        const user = await this.userRepository.findOne({
          where: { id: order.userId },
        });

        if (user && order.invoiceUrl) {
          await this.mailService.sendInvoice(
            user.email,
            user.name,
            order.invoiceUrl,
          );
        }

        // ✅ stock reducing
        if (order.type === PaymentType.BUY_NOW && order.productId) {
          const product = await this.productRepository.findOne({
            where: { productId: order.productId },
          });

          if (product) {
            product.productStockQuantity -= 1;
            await this.productRepository.save(product);
          }
        }

        if (order.type === PaymentType.CART && order.cartSnapshot?.length) {
          for (const item of order.cartSnapshot) {
            const product = await this.productRepository.findOne({
              where: { productId: item.productId },
            });

            if (product) {
              product.productStockQuantity -= item.quantity;
              await this.productRepository.save(product);
            }
          }

          // cart delete LAST
          await this.cartRepository.delete({ user: { id: order.userId } });
        }

        return { status: 'ok' };
      } catch (err) {
        console.error('🔥 Post payment failed:', err);
        return { status: 'error' };
      }
    }

    // ================= FAILED =================
    if (eventType === 'payment.failed') {
      order.status = PaymentStatus.FAILED;
      await this.paymentRepository.save(order);
    }

    return { status: 'ok' };
    } catch (error) {
      console.error('🔥 Post payment failed:', error);
      return { status: 'error' };
    }
  }
}
