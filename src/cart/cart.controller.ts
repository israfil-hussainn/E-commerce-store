import {
  Controller,
  Delete,
  Get,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { AuthGuard } from 'src/guards/auth/auth.guard';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  // ## Keep products in Cart
  // Post-Route:- /cart/productId
  @UseGuards(AuthGuard)
  @Post(':productId')
  async addToCart(@Request() req) {
    const userId = req.user.id;
    const productId = req.params.productId;
    const product = await this.cartService.addToCart(userId, productId);
    return product;
  }

  // ## Delete products in Cart
  // Delete-Route:- /cart/cartId
  @UseGuards(AuthGuard)
  @Delete(':cartId')
  async removeFromCart(@Request() req) {
    const userId = req.user.id;
    const cartId = req.params.cartId;
    const product = await this.cartService.removeFromCart(cartId, userId);
    return product;
  }

  // ## Get products in Cart
  // Get-Route:- /cart
  @UseGuards(AuthGuard)
  @Get()
  async checkout(@Request() req) {
    const userId = req.user.id;
    const cart = await this.cartService.getUserCart(userId);
    return cart;
  }
}
