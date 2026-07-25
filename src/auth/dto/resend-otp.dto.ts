import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty } from 'class-validator';

export class ResendOtpDto {
    @IsEmail({}, { message: "Please Provide a valid email address" })
    @IsNotEmpty()
    @Transform(({ value }) => value?.toLowerCase().trim())
    email!: string;
}