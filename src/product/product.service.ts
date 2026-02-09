import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './product.entity';
import { Repository } from 'typeorm';
import { AddProductDto } from './dto/addProduct.dto';
import {
  updateProductDto,
  updateProductImageDto,
} from './dto/updateProduct.dto';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    private readonly CloudinaryService: CloudinaryService,
  ) {}

  // ## Creating product and uploading Images of product
  async createProduct(
    userId: string,
    addProductDto: AddProductDto,
    files?: Express.Multer.File[],
  ): Promise<{ message: string; product: Product }> {
    try {
      if (!files || files.length < 3)
        throw new BadRequestException('At least 3 images are required');
      if (!files || files.length > 7)
        throw new BadRequestException('Maximum 7 images allowed');

      const product = this.productRepository.create({
        ...addProductDto,
        userId,
        images: [],
      });
      await this.productRepository.save(product);

      const folderName = `${this.productRepository.metadata.tableName}/${userId}/${product.productId}`;
      const uploadedImages: { url: string; publicId: string }[] = [];

      for (const file of files) {
        const result = await this.CloudinaryService.uploadImage(
          file,
          folderName,
        );
        const uploadResult = Array.isArray(result) ? result[0] : result;
        uploadedImages.push({
          url: uploadResult.secure_url,
          publicId: uploadResult.public_id,
        });
      }

      product.images = uploadedImages;
      await this.productRepository.save(product);

      return {
        message: 'Product created successfully',
        product,
      };
    } catch (error: any) {
      throw new BadRequestException(
        error.message || 'Failed to create product',
      );
    }
  }

  // ## Updating Product info 
  async updateProduct(
    userId: string,
    productId: string,
    updateProductDto: updateProductDto,
  ): Promise<{ message: string; updatedProduct: Product }> {
    try {
      const product = await this.productRepository.findOne({
        where: { userId, productId },
      });
      if (!product) throw new BadRequestException('Product not found');

      Object.assign(product, updateProductDto);

      await this.productRepository.save(product);

      return {
        message: 'Product updated successfully',
        updatedProduct: product,
      };
    } catch (error) {
      throw new BadRequestException(error.message || 'Product not found');
    }
  }

  // ## updating with new image and deleting old image
  async updateProductImage(
    userId: string,
    productId: string,
    dto: updateProductImageDto,
    file?: Express.Multer.File,
  ): Promise<{ message: string; product: Product }> {
try {
      const product = await this.productRepository.findOne({
      where: { userId, productId },
    });

    if (!product) {
      throw new BadRequestException('Product not found');
    }

    const { index } = dto;

    // Validate index
    if (!product.images || product.images.length === 0) {
      throw new BadRequestException('No images found for this product');
    }

    const folderName = `${this.productRepository.metadata.tableName}/${userId}/${productId}`;

    const oldImage = product.images[index];
    if (oldImage?.publicId) {
      await this.CloudinaryService.deleteImage(oldImage.publicId);
    }

    if (!file) {
      throw new BadRequestException('No file provided for image update');
    }
    const result = await this.CloudinaryService.uploadImage(file, folderName);
    const uploadResult = Array.isArray(result) ? result[0] : result;

    product.images[index] = {
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id,
    };
    await this.productRepository.save(product);

    return {
      message: 'Image updated successfully',
      product,
    };
} catch (error) {
  throw new BadRequestException(
    error.message || 'Failed to update product image',
  );
}
  }

  // ## Fetching all products of own uploading products
  async getProducts(
    userId: string,
  ): Promise<{ message: string; Products: Product[] }> {
    try {
      const products = await this.productRepository.find({
        where: { userId: userId },
      });

      return {
        message: 'Products retrieved successfully',
        Products: products,
      };
    } catch (error) {
      throw new BadRequestException('Failed to get products');
    }
  }

  // ## Fetching single product by Id
  async getProductById(
    productId: string,
  ): Promise<{ message: string; SingleProduct: Product }> {
    try {
      const Product = await this.productRepository.findOne({
        where: {
          productId: productId,
        },
      });

      if (!Product) {
        throw new BadRequestException('Product not found');
      }
      return {
        message: 'Product retrieved successfully',
        SingleProduct: Product,
      };
    } catch (error) {
      throw new BadRequestException('Failed to get product by id');
    }
  }

  // ## get all products with filters by min, max proice and by br4and and by name and by which cateogry
  async getAllProductsByFilters(filters: {
    productName?: string;
    productBrand?: string;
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
      | 'Baby & Kids';
    productType?: 'New' | 'Used' | 'Refurbished';
    minPrice?: number;
    maxPrice?: number;
    page?: number;
    limit?: number;
  }): Promise<{
    message: string;
    total: number;
    page: number;
    limit: number;
    products: Product[];
  }> {
    try {
      const query = this.productRepository.createQueryBuilder('product');

      if (filters.productName) {
        query.andWhere('product.productName ILIKE :name', {
          name: `%${filters.productName}%`,
        });
      }
      if (filters.productBrand) {
        query.andWhere('product.productBrand ILIKE :brand', {
          brand: `%${filters.productBrand}%`,
        });
      }
      if (filters.productCategory) {
        query.andWhere('product.productCategory = :category', {
          category: filters.productCategory,
        });
      }
      if (filters.productType) {
        query.andWhere('product.productType = :type', {
          type: filters.productType,
        });
      }
      if (filters.minPrice !== undefined) {
        query.andWhere('product.productPrice >= :minPrice', {
          minPrice: filters.minPrice,
        });
      }
      if (filters.maxPrice !== undefined) {
        query.andWhere('product.productPrice <= :maxPrice', {
          maxPrice: filters.maxPrice,
        });
      }

      const page = filters.page || 1;
      const limit = filters.limit || 10;
      const skip = (page - 1) * limit;

      query.skip(skip).take(limit);

      const [products, total] = await query.getManyAndCount();

      return {
        message: 'Products retrieved successfully',
        total,
        page,
        limit,
        products,
      };
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException('Failed to get products');
    }
  }

  // ## deleting products by product id and also delete images
  async deleteProduct(
    productId: string,
    userId: string,
  ): Promise<{ message: string }> {
    try {
      // Fetch the product first to access its images
      const product = await this.productRepository.findOne({
        where: { userId: userId, productId: productId },
      });

      if (product && product.images && product.images.length > 0) {
        for (const img of product.images) {
          if (img.publicId) {
            await this.CloudinaryService.deleteImage(img.publicId);
          }
        }
      }

      const result = await this.productRepository.delete({
        userId: userId,
        productId: productId,
      });

      if (result.affected === 0) {
        throw new BadRequestException('Failed to delete product');
      }

      return {
        message: 'Product deleted successfully',
      };
    } catch (error) {
      throw new BadRequestException('Failed to delete product');
    }
  }
}
