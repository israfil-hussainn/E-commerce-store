import { IsNotEmpty, IsNumber,IsString } from "class-validator";

// ## In Address Database Fields -- address, landmark, pincode, city, state, country
export class addAddressDto{
    @IsString()
    @IsNotEmpty()
    address:string

    @IsString()
    @IsNotEmpty()
    landmark:string

    @IsString()
    @IsNotEmpty()
    pincode:string

    @IsString()
    @IsNotEmpty()
    city:string

    @IsString()
    @IsNotEmpty()
    state:string

    @IsString()
    @IsNotEmpty()
    country:string
}