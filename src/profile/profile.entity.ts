import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from 'src/auth/user.entity';

@Entity('profile')
export class Profile {
  findOne(arg0: { where: { userId: string } }) {
    throw new Error('Method not implemented.');
  }
  @PrimaryGeneratedColumn('uuid')
  profileId: string;

  @Column({ nullable: true, unique: true })
  phoneNumber: string;

  @Column({ nullable: true, unique: true })
  secondaryPhoneNumber: string;

  @Column({ nullable: true })
  businessName: string;

  @Column({ nullable: true, unique: true })
  panCardNumber: string;

  @Column({ nullable: true })
  bankAccountNumber: string;

  @Column({ nullable: true })
  bankIFSCCode: string;

  @Column({ nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  avatarUrl: string | null;

  @Column({ type: 'text', nullable: true })
  avatarPublicId: string | null;

  @Column({ type: 'text', nullable: true })
  bankPassbookUrl: string | null;

  @Column({ type: 'text', nullable: true })
  bankPassbookPublicId: string | null;

  @OneToOne(() => User, (user) => user.profile, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string;

  @Column({ nullable: true })
  upiId: string;

  @Column({ nullable: true })
  gstNumber: string;

  @Column({ nullable: true })
  accountHolderName: string;
}
