import { IsNotEmpty, IsString } from 'class-validator';

export class addReviewDto {
  @IsString()
  @IsNotEmpty()
  content: string;

  @IsString()
  @IsNotEmpty()
  stars: number;
}
