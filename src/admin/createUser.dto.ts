import { IsEmail, IsString, MinLength } from 'class-validator';

// ## DTO of Creating User By Admin
export class CreateUserDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;
}
