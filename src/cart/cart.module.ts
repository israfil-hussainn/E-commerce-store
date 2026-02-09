import { Module } from '@nestjs/common';
import { CartController } from './cart.controller';
import { CartService } from './cart.service';
import { User } from 'src/auth/user.entity';
import { Cart } from './cart.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from 'src/product/product.entity';

@Module({
  imports:[
    TypeOrmModule.forFeature([Cart, User, Product])
  ],
  controllers: [CartController],
  providers: [CartService]
})
export class CartModule {}
