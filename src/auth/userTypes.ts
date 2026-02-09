import { SetMetadata } from "@nestjs/common";

// ## In this All role of user and Exporting it
export enum Role {
    User ="user",
    Vendor = "vendor",
    Admin =  "admin",
    Delivery = "delivery"
}

export const ROLES_KEY = 'roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);