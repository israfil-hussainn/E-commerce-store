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

@Entity('reviews')
export class Review {
  @PrimaryGeneratedColumn('uuid')
  reviewId: string;

  @Column()
  content: string;

  @Column()
  stars: number;

  @ManyToOne(() => User, (user) => user.reviews, {onDelete:'CASCADE'})
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string;

  @ManyToOne(() => Product, (product) => product.reviews,{onDelete:'CASCADE'})
  @JoinColumn({ name: 'productId' })
  product: Product;

  @Column()
  productId: string;

  @Column({ type: 'text', nullable: true })
  image1Url: string | null;

  @Column({ type: 'text', nullable: true })
  image1PublicId: string | null;

  @Column({ type: 'text', nullable: true })
  image2Url: string | null;

  @Column({ type: 'text', nullable: true })
  image2PublicId: string | null;

  @Column({ type: 'text', nullable: true })
  videoUrl: string | null;

  @Column({ type: 'text', nullable: true })
  videoPublicId: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
