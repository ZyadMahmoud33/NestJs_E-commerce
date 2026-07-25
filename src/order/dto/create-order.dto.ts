import { IsString } from "@nestjs/class-validator";
import { IsNotEmpty, IsOptional } from "class-validator";

export class CreateOrderDto {
    @IsString()
    @IsNotEmpty({ message: 'Shippind Address is required to process deliveries'})
    shippingAddress!: string;

    @IsString()
    @IsOptional()
    couponCode?: string;
}
