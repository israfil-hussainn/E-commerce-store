import { IsNumber, ValidateNested } from 'class-validator';
import { AddProductDto, ProductImageDto } from './addProduct.dto';
import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';

export class updateProductDto extends PartialType(AddProductDto) {}

export class updateProductImageDto {
  @IsNumber()
  index: number;

  @ValidateNested()
  @Type(() => ProductImageDto)
  newImage: ProductImageDto;
}
