import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsString,
  ValidateNested,
} from 'class-validator';

export class ProductImageDto {
  @IsString()
  @IsNotEmpty()
  url: string;

  @IsString()
  @IsNotEmpty()
  publicId: string;
}

export class AddProductDto {
  @IsString()
  @IsNotEmpty()
  productName: string;

  @IsNumber()
  @IsNotEmpty()
  productPrice: number;

  @IsString()
  @IsNotEmpty()
  productBrand: string;

  @IsString()
  @IsNotEmpty()
  productDescription: string;

  @IsString()
  @IsNotEmpty()
  productCategory: string;

  @IsString()
  @IsNotEmpty()
  productType: string;

  @IsNumber()
  @IsNotEmpty()
  productStockQuantity: number;

  @IsNumber()
  @IsNotEmpty()
  productDeliveryPrice: number;

  @IsNumber()
  @IsNotEmpty()
  productDeliveryTime: number;

  @IsNumber()
  @IsNotEmpty()
  productReturnDays: number;

  @IsNumber()
  @IsNotEmpty()
  productWarrantyMonths: number;

  @IsString()
  @IsNotEmpty()
  productCountryOfOrigin: string;

  @IsNumber()
  @IsNotEmpty()
  productWeightInKg: number;

  @IsString()
  @IsNotEmpty()
  productDimensionsInCm: string;

  @IsString()
  @IsNotEmpty()
  productSKU: string;

  @IsArray()
  @ArrayMinSize(3, { message: 'At least 3 images are required' })
  @ArrayMaxSize(7, { message: 'Maximum 7 images allowed' })
  @ValidateNested({ each: true })
  @Type(() => ProductImageDto)
  images: ProductImageDto[];
}
