import { Transform } from 'class-transformer';
import { IsEmail, IsEnum, IsInt, IsNotEmpty, IsOptional, IsPhoneNumber, IsString, Length, Max, Min, ValidateIf } from 'class-validator';
import { GenderEnum, ProviderEnum, RoleEnum } from 'src/common/enums/user.enums';

export class CreateUserDto {
    @IsString()
    @IsNotEmpty()
    @Length(2, 20, { 
        message: "FirstName Must be Between 2 and 20 charcter Long " ,
    })
    @Transform(({ value }) => value?.trim())
    firstName!: string;

    @IsString()
    @IsNotEmpty()
    @Length(2, 20, { 
        message: "FirstName Must be Between 2 and 20 charcter Long " ,
    })
    @Transform(({ value }) => value?.trim())
    lastName!: string;
    
    @IsEmail ({} , {message: "Please Provice a valid email address"})
    @IsNotEmpty()
    @Transform(({value}) => value?.toLowerCase().trim())
    email!: string;

    @IsString ()
    @IsNotEmpty()
    @Length(6 , 100, {message:"Password Must be at least 6 characters long"})
    @ValidateIf((dto: CreateUserDto) => dto.provider !== ProviderEnum.SYSTEM)
    password!: string;

    @IsEnum(GenderEnum, {
        message:" Gender value is not valid Gender Selection"
    })
    @IsOptional()
    gender!: string;

    @IsEnum(ProviderEnum, {
        message:"Provider value is not a valid authentication provider",
    })
    @IsOptional()
    provider!: string;

    @IsEnum(RoleEnum, {
        message:' Role value is not a valid role'
    })
    @IsOptional()
    role!: string;
    
    @IsInt()
    @Min(18)
    @Max(70)
    age?: number;
    
    @IsString()
    @IsOptional()
    bio?: string;
    
    @IsString({ each: true })
    @IsOptional()
    skills?: string[];
    

    @IsPhoneNumber('EG')
    @IsOptional()
    phone?: string;
}
