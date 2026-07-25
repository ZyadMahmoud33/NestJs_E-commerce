import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Brand, HBrandDocument } from 'src/DB/models/brand.model';
import { CreateBrandDto } from './dto/create-brand-dto';
import { UpdateBrandDto } from './dto/update-brand-dto';
import { Cateogary, HCateogaryDocument } from 'src/DB/models/cateogary.model';

@Injectable()
export class BrandService {
    constructor(
            @InjectModel(Brand.name)
            private readonly brandModel: Model<HBrandDocument>,
            @InjectModel(Cateogary.name)
            private readonly cateogaryModel: Model<HCateogaryDocument>
        ) {}

        private async ValidateCategoriesExists(categoryIds: string[]): Promise<void> {
            if (categoryIds.length === 0) return;
            const existingCategories = await this.cateogaryModel.countDocuments({ _id: { $in: categoryIds } });
            if (existingCategories !== categoryIds.length) 
                throw new BadRequestException('One or more categories not found');
            
        }

        async create(dto: CreateBrandDto , logoUrl: string , adminId: string) {
            await this.ValidateCategoriesExists(dto.cateogries);
            const brand = await this.brandModel.findOne({
                name: CreateBrandDto.name,
            });
            if (brand) throw new ConflictException('Brand already exists');
    
            const newBrand = new this.brandModel({
                ...dto,
                logo: logoUrl,
                createdBy: adminId,
            });
    
            return newBrand.save();
        }
    
        async update(dto: UpdateBrandDto , id: string, logoUrl?: string | undefined) {
            if (dto.cateogries) {
        await this.ValidateCategoriesExists(dto.cateogries);
    }

            const updatedPayload = { ...dto };
            if (logoUrl) updatedPayload.logo = logoUrl;
    
            const updated = await this.brandModel.findByIdAndUpdate(
                id,
                updatedPayload, 
                { new: true }
            );
            if (!updated) throw new NotFoundException('Brand doc not found...');
    
            return updated;
        }
    
        async findAll() {
            return this.brandModel
            .find()
            .populate('createdBy', 'firstName lastName email')
        }
    
        async findById(id: string) {
            const brand = await this.brandModel
            .findById(id)
            .populate('createdBy');
            if (!brand) throw new NotFoundException('Brand Not Found');
            return brand;
        }
        
}
