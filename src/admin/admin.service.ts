import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/auth/user.entity';
import { Repository } from 'typeorm';
import { CreateUserDto } from './createUser.dto';
import bcrypt from 'bcrypt';
import { Profile } from 'src/profile/profile.entity';
import { Address } from 'src/address/address.entity';
import { Cart } from 'src/cart/cart.entity';
import { Payment } from 'src/payment/payment.entity';
import { Review } from 'src/review/review.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private readonly UserRepository: Repository<User>,

    @InjectRepository(Profile)
    private readonly ProfileRepository: Repository<Profile>,

    @InjectRepository(Address)
    private readonly AddressRepository: Repository<Address>,

    @InjectRepository(Cart)
    private readonly CartRepository: Repository<Cart>,

    @InjectRepository(Payment)
    private readonly PaymentRepository: Repository<Payment>,

    @InjectRepository(Review)
    private readonly ReviewRepository: Repository<Review>,
  ) {}

  // ## Creating User By Admin with Name , Email, and Password
  async createUser(createUserDto: CreateUserDto): Promise<User> {
   try {
     const { email, password } = createUserDto;

    const existingUser = await this.UserRepository.findOne({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hash = await bcrypt.hash(password, 10);

    const user = this.UserRepository.create({
      ...createUserDto,
      password: hash,
    });
    console.log('Creating user:', user);
    await this.UserRepository.save(user);

    return user;
   } catch (error) {
     throw new BadRequestException('Failed to create user');
   }
  }

  // ## Deleteting User with UserId
  async deleteAccount(id: string): Promise<{ message: string }> {
    try {
      await this.UserRepository.findOne({ where: { id } });
    await this.UserRepository.delete(id);
    return { message: 'Account deleted successfully' };
    } catch (error) {
      throw new BadRequestException('Failed to delete account');
    }
  }

  // ## Fetching All Details of User using their search email, name, role with Pagination the details related of his Profile, Address, Cart, Review and Payments
  async getUsers(filters: {
    search?: string;
    role?: string;
    page?: number;
    limit?: number;
  }) {
   try {
     const { search, role, page = 1, limit = 10 } = filters;

    // # Building The Query for Result
    const query = this.UserRepository.createQueryBuilder('user');

    if (search) {
      query.andWhere('(user.name LIKE :search OR user.email LIKE :search)', {
        search: `%${search}%`,
      });
    }

    if (role) {
      query.andWhere('user.role = :role', { role });
    }

    query.skip((page - 1) * limit).take(limit);

    const [users, total] = await query.getManyAndCount();

    const data = await Promise.all(
      users.map(async (user) => {
        // ## FETCHING PROFILE DETAILS
        const profile = await this.ProfileRepository.findOne({
          where: { userId: user.id },
        });

        let safeProfile: any = null;

        if (profile) {
          const { profileId, userId, ...rest } = profile;
          safeProfile = rest;
        }

        //  ## FETCHING ADDRESS DETAILS
        const address = await this.AddressRepository.find({
          where: { userId: user.id },
        });

        let safeAddress: any[] = [];

        if (address.length) {
          safeAddress = address.map((address) => {
            if (!address) return null;

            const { addressId, userId, createdAt, updatedAt, ...rest } =
              address;

            return {
              safeAddress: rest,
            };
          });
        }

        // ## FETCHING CART DETAILS
        const cart = await this.CartRepository.find({
          where: { user: { id: user.id } },
          relations: ['product'],
        });

        let safeCart: any[] = [];

        if (cart.length) {
          safeCart = cart
            .map((cart) => {
              if (!cart.product) return null;

              const {
                createdAt,
                updatedAt,
                productId,
                userId,
                ...safeProduct
              } = cart.product;

              return {
                quantity: cart.quantity,
                product: safeProduct,
              };
            })
            .filter(Boolean);
        }

        // ## FETCHING REVIEWS DETAILS
        const review = await this.ReviewRepository.find({
          where: { userId: user.id },
          relations: ['product'],
        });

        let safeReview: any[] = [];

        if (review.length) {
          safeReview = review
            .map((review) => {
              if (!review) return null;

              const { reviewId, userId, createdAt, updatedAt, ...rest } =
                review;

              return {
                safeReview: rest,
              };
            })
            .filter(Boolean);
        }

        // ## FETCHING PAYMENT DETAILS
        const order = await this.PaymentRepository.find({
          where: { userId: user.id },
          relations: ['product'],
        });

        let safeOrder: any[] = [];

        if (order.length) {
          safeOrder = order
            .map((order) => {
              if (!order) return null;

              const { userId, productId, createdAt, updatedAt, ...rest } =
                order;

              return {
                safeOrder: rest,
              };
            })
            .filter(Boolean);
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
          profile: safeProfile || null,
          address: safeAddress || null,
          cart: safeCart || null,
          review: safeReview || null,
          order: safeOrder || null,
        };
      }),
    );

    return {
      total,
      page,
      limit,
      data,
    };
   } catch (error) {
     throw new BadRequestException('Failed to fetch user data');
   }
  }

  // ## Fetching all Payment Records during Given date
  async getPaymentStats(start: Date, end: Date) {
    try {
      end.setHours(23, 59, 59, 999);

    if (!start || !end) {
      throw new BadRequestException('startDate and endDate are required');
    }

    if (new Date(start) > new Date(end)) {
      throw new BadRequestException('startDate cannot be after endDate');
    }

    const result = await this.PaymentRepository.createQueryBuilder('p')
      .select('COUNT(p.paymentId)', 'totalOrders')
      .addSelect('COALESCE(SUM(p.amount), 0)', 'totalRevenue')
      .where('p.status = :status', { status: 'SUCCESS' }) // sirf successful
      .andWhere('p.createdAt BETWEEN :start AND :end', { start, end })
      .getRawOne();

    return {
      totalOrders: Number(result.totalOrders) || 0,
      totalRevenue: Number(result.totalRevenue) || 0,
      startDate: start,
      endDate: end,
    };
    } catch (error) {
      throw new BadRequestException('Failed to fetch payment stats');
    }
  }
}
