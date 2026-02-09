import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
  CreateDateColumn,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Role } from './userTypes';
import { Product } from 'src/product/product.entity';
import { Cart } from 'src/cart/cart.entity';
import { Review } from 'src/review/review.entity';
import { Address } from 'src/address/address.entity';
import { Profile } from 'src/profile/profile.entity';
import { Payment } from 'src/payment/payment.entity';

// Creating UserDB Fields -- id, name, email, password, role, hashedRefreshToken, refreshTokenExpiresAt, lastUsedAt, googleId, provider for google only, createdAt and updatedAt
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({nullable: true})
  name: string;

  @Column({ unique: true })
  email: string;

  @Column({nullable: true})
  password: string;

  @Column({ default: Role.User })
  role: string;

  @Column({ type: 'text', nullable: true })
  hashedRefreshToken: string | null;

  @Column({ type: 'timestamp', nullable: true })
  refreshTokenExpiresAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastUsedAt?: Date;

  @Column({ nullable: true })
  googleId?: string;

  @Column({ nullable: true })
  provider?: string;

  // # Estb. relation from Product DB that one vendor can create more products
  @OneToMany(() => Product, (product) => product.user)
  products: Product[];

  // # Estb. relation from Cart DB that one user can create more carts of products
  @OneToMany(() => Cart, (cart) => cart.user)
  carts: Cart[];

  // # Estb. relation from Review DB that one user can create more Review of products
  @OneToMany(() => Review, (review) => review.user)
  reviews: Review[];

  // # Estb. relation from Address DB that one user can create more Address of them
  @OneToMany(() => Address, (address) => address.user)
  address: Address[];

  // # Estb. relation from Profile DB that one user can create only one Profile
  @OneToOne(() => Profile, (profile) => profile.user)
  profile:Profile[];

  // # Estb. relation from Payment DB that one user can do Only one Payment at a Time
  @OneToOne(() => Payment, (payment) => payment.user)
  payment:Payment[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
