import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Address } from './address.entity';
import { Repository } from 'typeorm';
import { addAddressDto } from './dto/addAddress.dto';
import { updateAddressDto } from './dto/updateAddress.dto';

@Injectable()
export class AddressService {
    constructor(
        // ## We Injecting Fields 
        @InjectRepository(Address)
        private addressRepository: Repository<Address>
    ){}

    // ## Adding Multiple address of a single user
    async addAddress(userId:string,AddAddresDto:addAddressDto):Promise<{message:string; address:Address}>{
        try {
            const newAddress = await this.addressRepository.save({
            ...AddAddresDto,
            userId:userId
        })

        if (!newAddress) {
        throw new BadRequestException('Failed to add Address');
      }
        return{
            message:"Address Aded Successfully",
            address:newAddress
        }
        } catch (error) {
            console.log("This is Error: ",error)
            throw new BadRequestException('Failed to add Address');
        }
    }

    // ## Updating Single address using UserId
    async updateAddress(userId:string,addressId:string,UpdateAddressDto:updateAddressDto):Promise<{message:string;address:Address}>{
       try {
         const updatedAddress = await this.addressRepository.findOne({
            where:{
                userId:userId,
                addressId:addressId
            }
        })

        if(!updatedAddress){throw new BadRequestException('Failed to add Address');}

        Object.assign(updatedAddress, UpdateAddressDto)

        await this.addressRepository.save(updatedAddress)
        return{
            message:"Address Updated Successfully",
            address:updatedAddress
        }
       } catch (error) {
        throw new BadRequestException('Failed to Update Address');
       }
    }

    // ## Get All User Address By UserId
    async getAllAddress(userId:string):Promise<{message:string;address:Address[]}>{
        try {
            const allAddress = await this.addressRepository.find({
            where:{
                userId:userId
            }
        })

        if(!allAddress){throw new BadRequestException('Failed to fetch Addresses');}

        return{
            message:"Address Fetched Succssfully..",
            address:allAddress
        }
        } catch (error) {
            throw new BadRequestException('Failed to fetch Addresses');
        }
    }

    // ## Deleting Single Address By UserId
    async deleteAddress(userId:string,addressId:string):Promise<{message:string}>{
        try {
            const deletedAddress = await this.addressRepository.delete({
                userId:userId,
                addressId:addressId
        })

        if(deletedAddress.affected === 0){throw new BadRequestException('Failed to delete Addresses');}

        return{
            message:"Address Deleted Succssfully.."
        }
        } catch (error) {
            throw new BadRequestException('Failed to delete Addresses');
        }
    }

}
