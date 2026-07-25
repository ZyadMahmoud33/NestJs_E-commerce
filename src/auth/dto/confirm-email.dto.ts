import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString} from 'class-validator';

export class ConfirmEmailDto {
   
    @IsEmail ({} , {message: "Please Provice a valid email address"})
    @IsNotEmpty()
    @Transform(({value}) => value?.toLowerCase().trim())
    email!: string;

    @IsString()
    @IsNotEmpty({ message: "OTP Verification code cannot be blank" })
    confirmEmailOTP!: string;


    
}
