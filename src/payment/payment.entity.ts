import { User } from 'src/auth/user.entity';
import { Product } from 'src/product/product.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum PaymentStatus {
  PENDING = 'PENDING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
}

export enum PaymentType {
  BUY_NOW = 'BUY_NOW',
  CART = 'CART',
}

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  paymentId: string;

  // ================= RAZORPAY =================
  @Column({ nullable: true })
  razorpayOrderId?: string;

  @Column({ nullable: true })
  razorpayPaymentId?: string;

  // ================= AMOUNT =================
  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  amount: string;

  // ================= STATUS =================
  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  status: PaymentStatus;

  @Column({
    type: 'enum',
    enum: PaymentType,
  })
  type: PaymentType;

  // ================= USER =================
  @ManyToOne(() => User, (user) => user.payment, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string;

  // ================= PRODUCT (BUY_NOW) =================
  @ManyToOne(() => Product, (product) => product.payment, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'productId' })
  product?: Product;

  @Column({ nullable: true })
  productId?: string;

  // ================= CART SNAPSHOT =================
  @Column({ type: 'json', nullable: true })
  cartSnapshot?: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    description?: string;
  }[];

  // ================= DELIVERY =================
  @Column({ type: 'json', nullable: true })
  deliveryInfo?: {
    addressId: string;
    address: string;
    landmark?: string;
    city: string;
    state: string;
    country: string;
    pincode: string;
    phoneNumber: string;
    paymentMethod: 'COD' | 'ONLINE';
  };

  // ================= INVOICE =================
  @Column({ nullable: true })
  invoiceUrl?: string;

  // ================= TIMESTAMPS =================
  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
