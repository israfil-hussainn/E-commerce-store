import { IsEmail, IsNotEmpty, IsString } from "class-validator"

export class registerDto {
    @IsNotEmpty()
    @IsString()
    name:string

    @IsEmail()
    @IsNotEmpty()
    email: string

    @IsNotEmpty()
    @IsString()
    password:string
}