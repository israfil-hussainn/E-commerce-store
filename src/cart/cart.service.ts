import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Cart } from './cart.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from 'src/product/product.entity';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart)
    private readonly cartRepository: Repository<Cart>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  // ## Add product to cart with Price
  async addToCart(
    userId: string,
    productId: string,
  ): Promise<{ message: string; cart: Cart }> {
    try {
      // 1️⃣ Check product exists
      const product = await this.productRepository.findOne({
        where: { productId },
      });

      if (!product) {
        throw new NotFoundException('Product not found');
      }

      // 2️⃣ Check if already in cart
      const existingCartItem = await this.cartRepository.findOne({
        where: {
          user: { id: userId },
          product: { productId },
        },
        relations: ['product'],
      });

      // 3️⃣ If exists → increase quantity
      if (existingCartItem) {
        // 🚫 Stock check
        if (existingCartItem.quantity >= product.productStockQuantity) {
          throw new BadRequestException(
            `Only ${product.productStockQuantity} items available in stock`,
          );
        }

        existingCartItem.quantity += 1;

        const updatedCart = await this.cartRepository.save(existingCartItem);

        return {
          message: 'Product quantity updated in cart',
          cart: updatedCart,
        };
      }

      // 4️⃣ If not exists → create new cart item
      if (product.productStockQuantity < 1) {
        throw new BadRequestException('Product is out of stock');
      }

      const newCartItem = this.cartRepository.create({
        user: { id: userId }, // relation via PK
        product: { productId }, // relation via PK
        quantity: 1,
      });

      const savedCart = await this.cartRepository.save(newCartItem);

      return {
        message: 'Product added to cart successfully',
        cart: savedCart,
      };
    } catch (error) {
      throw new BadRequestException(
        error.message || 'Failed to add product to cart',
      );
    }
  }

  // ## Remove Product from carts
  async removeFromCart(
    cartId: string,
    userId: string,
  ): Promise<{ message: string }> {
    // 1️⃣ Pehle cart item find karo
    const cartItem = await this.cartRepository.findOne({
      where: {
        cartId,
        user: { id: userId },
      },
    });

    if (!cartItem) {
      throw new NotFoundException('Cart item not found');
    }

    // 2️⃣ Remove karo
    await this.cartRepository.remove(cartItem);

    return {
      message: 'Product removed from cart successfully',
    };
  }

  // ## Get all Products from the Cart
  async getUserCart(userId: string): Promise<{items: {
      productId: string;
      name: string;
      price: number;
      quantity: number;
      itemTotal: number;
    }[];
    subtotal: number;
  }> {
    try {
      const cartItems = await this.cartRepository.find({
        where: {
          user: { id: userId }, // ✅ relation se filter
        },
        relations: ['product'],
      });

      let subtotal = 0;

      const items = cartItems.map((item) => {
        const price = Number(item.product.productPrice);
        const quantity = Number(item.quantity);
        const itemTotal = price * quantity;

        subtotal += itemTotal;

        return {
          cartId: item.cartId,
          productId: item.product.productId,
          name: item.product.productName,
          price,
          quantity,
          itemTotal,
        };
      });

      return {
        items,
        subtotal,
      };
    } catch (error) {
      throw new BadRequestException('Failed to retrieve cart items');
    }
  }
}
