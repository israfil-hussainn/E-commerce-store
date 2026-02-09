import {
  Entity,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from 'src/auth/user.entity';
import { Cart } from 'src/cart/cart.entity';
import { Review } from 'src/review/review.entity';
import { Payment } from 'src/payment/payment.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  productId: string;

  @Column()
  productName: string;

  @Column()
  productPrice: number;

  @Column()
  productBrand: string;

  @Column()
  productDescription: string;

  @Column({
    type: 'enum',
    enum: [
      'Electronics',
      'Food & Beverages',
      'Fashion & Apparel',
      'Home & Living',
      'Beauty & Personal Care',
      'Sports & Outdoors',
      'Toys & Hobbies',
      'Automotive & Tools',
      'Books & Stationery',
      'Pets',
      'Baby & Kids',
    ],
    default: 'Electronics',
  })
  productCategory: string;

  @Column({
    type: 'enum',
    enum: ['New', 'Used', 'Refurbished'],
    default: 'New',
  })
  productType: string;

  @Column()
  productStockQuantity: number;

  @Column()
  productDeliveryPrice: number;

  @Column()
  productDeliveryTime: number;

  @Column()
  productReturnDays: number;

  @Column()
  productWarrantyMonths: number;

  @Column()
  productCountryOfOrigin: string;

  @Column()
  productWeightInKg: number;

  @Column()
  productDimensionsInCm: string;

  @Column({
    unique: true,
  })
  productSKU: string;

  @ManyToOne(() => User, (user) => user.products, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string;

  @OneToMany(() => Cart, (cart) => cart.product)
  carts: Cart[];

  @OneToMany(() => Review, (review) => review.product)
  reviews: Review[];

  @OneToMany(() => Payment, (payment) => payment.product)
  payment: Payment[];

  @Column({ type: 'json', nullable: true })
  images: { url: string; publicId: string }[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
  id: null;
}
