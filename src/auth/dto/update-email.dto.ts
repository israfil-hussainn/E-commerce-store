import { IsEmail, IsNotEmpty } from "class-validator";

export class updateEmailDto {
    @IsEmail()
    @IsNotEmpty()
    newEmail: string;
}