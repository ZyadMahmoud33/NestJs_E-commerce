import { Transform } from "class-transformer";
import { IsArray, IsMongoId, IsNotEmpty, IsString, Length } from "class-validator";


export class CreateBrandDto {
    @IsString()
    @IsNotEmpty({ message: 'Brand name is required' })
    @Length(2, 50, {
         message: 'Brand name must be between 2 and 50 characters'
        })
    @Transform(({ value }) => value.trim())
    name!: string;

    @IsString()
    @IsNotEmpty({ message: 'Brand logo is required' })
    logo!: string;

    @IsArray({ message: 'Category IDs must be an array' })
    @IsMongoId({
        each: true,
        message: 'Each category ID must be a valid MongoDB ObjectId',
    })
    @Transform(({ value }) => {
        if (typeof value === 'string') {
            try {
                return JSON.parse(value);
            } catch  {
                return value;
            }
        }
        return value;
    })
    cateogries!: string[];

}