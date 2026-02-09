import { IsOptional, IsString } from "class-validator";

export class AddProfileDto {
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsOptional()
  @IsString()
  secondaryPhoneNumber?: string;

  @IsOptional()
  @IsString()
  upiId?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
