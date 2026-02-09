import { PartialType } from "@nestjs/mapped-types";
import { addAddressDto } from "./addAddress.dto";

// ## The whole addAddressDto is editable 
export class updateAddressDto extends PartialType(addAddressDto){}