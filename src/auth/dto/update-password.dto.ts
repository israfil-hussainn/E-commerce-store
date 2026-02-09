import { IsEmail, IsNotEmpty, IsString } from "class-validator";

export class updatePasswordDto {
    @IsString()
    @IsNotEmpty()
    oldPassword: string;

    @IsString()
    @IsNotEmpty()
    newPassword: string;
}