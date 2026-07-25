import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginDto {
    @IsEmail({}, { message: "Please Provide a valid email address" })
    @IsNotEmpty()
    @Transform(({ value }) => value?.toLowerCase().trim())
    email!: string;

    @IsString()
    @IsNotEmpty({ message: "Password cannot be blank" })
    password!: string;
}