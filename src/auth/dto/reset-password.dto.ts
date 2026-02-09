import {IsNotEmpty, IsString } from "class-validator";

export class resetPasswordDto {

    @IsString()
    @IsNotEmpty()
    newPassword: string;
}