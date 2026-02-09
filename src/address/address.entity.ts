import { User } from 'src/auth/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

// ## Creating Address Fields addressId, address, landmark, pincode, city, state, country, and createAt and pdatedAt
@Entity('address')
export class Address {
  @PrimaryGeneratedColumn('uuid')
  addressId: string;

  @Column()
  address: string;

  @Column()
  landmark: string;

  @Column()
  pincode: string;

  @Column()
  city: string;

  @Column()
  state: string;

  @Column()
  country: string;

  // # Estb. relation from User DB like Foreign Key in this DB
  @ManyToOne(() => User, (user) => user.address, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
