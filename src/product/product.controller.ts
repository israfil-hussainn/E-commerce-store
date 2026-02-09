import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Request,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { AddProductDto } from './dto/addProduct.dto';
import { AuthGuard } from 'src/guards/auth/auth.guard';
import {
  updateProductDto,
  updateProductImageDto,
} from './dto/updateProduct.dto';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { RolesGuard } from 'src/guards/roles/roles.guard';
import { Role, Roles } from 'src/auth/userTypes';
import { Product } from './product.entity';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  // ## Creating Products
  // Post-Route:- /product
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.Vendor)
  @Post()
  @UseInterceptors(
    FilesInterceptor('images', 7, {
      limits: {
        fileSize: 2 * 1024 * 1024,
      },
      fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|webp/;
        const ext = file.mimetype.split('/')[1];

        if (!allowedTypes.test(ext)) {
          return cb(
            new BadRequestException(
              'Only JPEG, JPG, PNG, and WEBP images are allowed',
            ),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  async createProduct(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() addProductDto: AddProductDto,
    @Request() req,
  ) {
    return await this.productService.createProduct(
      req.user.id,
      addProductDto,
      files,
    );
  }

  // ## Updating Products Information
  // Put-Route:- /product/productId
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.Vendor)
  @Put(':productId')
  async updateProduct(
    @Param('productId') productId: string,
    @Body() updateProductDto: updateProductDto,
    @Request() req,
  ) {
    return await this.productService.updateProduct(
      req.user.id,
      productId,
      updateProductDto,
    );
  }

  // ## Updating Products Images
  // Patch-Route:- /product/productId/image
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.Vendor)
  @Patch(':productId/image')
  @UseInterceptors(
    FileInterceptor('image', {
      limits: {
        fileSize: 2 * 1024 * 1024,
      },
      fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|webp/;
        const ext = file.mimetype.split('/')[1];

        if (!allowedTypes.test(ext)) {
          return cb(
            new BadRequestException(
              'Only JPEG, JPG, PNG, and WEBP images are allowed',
            ),
            false,
          );
        }

        cb(null, true);
      },
    }),
  )
  async updateProductImage(
    @Param('productId') productId: string,
    @Body() dto: updateProductImageDto,
    @UploadedFile() file: Express.Multer.File,
    @Request() req,
  ) {
    return this.productService.updateProductImage(
      req.user.id,
      productId,
      dto,
      file,
    );
  }

  // ## Fetching self created Products
  // Get-Route:- /product
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.Vendor)
  @Get()
  async getProducts(@Request() req) {
    const userId = req.user.id;
    const result = await this.productService.getProducts(userId);
    return result;
  }

  // ## Fetching all Products with Filters
  // Get Route:- /products/filters
  // Get Route:- /products/filters?productName=phone
  // Get Route:- /products/filters?productBrand=Apple
  // Get Route:- /products/filters?productCategory=Electronics&minPrice=500&maxPrice=2000
  // Get Route:- /product/filters?page=2&limit=5
  @Get('filters')
  async getAllProducts(
    @Query('productName') productName?: string,
    @Query('productBrand') productBrand?: string,
    @Query('productCategory')
    productCategory?:
      | 'Electronics'
      | 'Food & Beverages'
      | 'Fashion & Apparel'
      | 'Home & Living'
      | 'Beauty & Personal Care'
      | 'Sports & Outdoors'
      | 'Toys & Hobbies'
      | 'Automotive & Tools'
      | 'Books & Stationery'
      | 'Pets'
      | 'Baby & Kids',
    @Query('productType') productType?: 'New' | 'Used' | 'Refurbished',
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const filters = {
      productName,
      productBrand,
      productCategory,
      productType,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 10,
    };

    return this.productService.getAllProductsByFilters(filters);
  }

  // ## Fetching products with productId
  // Get-Route:- /products/productId
  @Get(':id')
  async getProductById(@Param('id') productId: string, @Request() req) {
    const result = await this.productService.getProductById(productId);
    return result;
  }

  // ## Deleting products with productId
  // Delete-Route:- /products/productId
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.Vendor)
  @Delete(':id')
  async deleteProduct(@Param('id') productId: string, @Request() req) {
    const userId = req.user.id;
    const result = await this.productService.deleteProduct(productId, userId);
    return result;
  }
}
