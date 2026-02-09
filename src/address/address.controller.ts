import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AddressService } from './address.service';
import { addAddressDto } from './dto/addAddress.dto';
import { AuthGuard } from 'src/guards/auth/auth.guard';
import { updateAddressDto } from './dto/updateAddress.dto';

@Controller('address')
export class AddressController {
  constructor(private readonly addressService: AddressService) {}

  // ## Creating Address
  // Post-Route:- /address
  @UseGuards(AuthGuard)
  @Post()
  async addAddress(@Body() AddAddresDto: addAddressDto, @Request() req) {
    const userId = req.user.id;
    return await this.addressService.addAddress(userId, AddAddresDto);
  }

  // ## Updating Address
  // Put-Route:- /address/addressId
  @UseGuards(AuthGuard)
  @Put(':addressId')
  async updateAddress(
    @Param('addressId') addressId: string,
    @Body() UpdateAddressDto: updateAddressDto,
    @Request() req,
  ) {
    const userId = req.user.id;
    return this.addressService.updateAddress(
      userId,
      addressId,
      UpdateAddressDto,
    );
  }

  // ## Get-Getting All Address
  // Get-Route:- /address
  @UseGuards(AuthGuard)
  @Get()
  async allAddress(@Request() req) {
    const userId = req.user.id;
    return await this.addressService.getAllAddress(userId);
  }

  // ## Deleting Single Address
  // Delete Route:- /address/addressId
  @UseGuards(AuthGuard)
  @Delete(':addressId')
  async DeleteAddress(@Param('addressId') addressId: string, @Request() req) {
    const userId = req.user.id;
    return await this.addressService.deleteAddress(userId, addressId);
  }

}
