import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cateogary } from 'src/DB/models/cateogary.model';
import { CreateCategoryDto } from './dto/create-category-dto';
import { UpdateCategoryDto } from './dto/update-category-dto';
@Injectable()
export class CateogryService {
    constructor(
        @InjectModel(Cateogary.name)
        private readonly cateogaryModel: Model<Cateogary>
    ) {}

    async create(dto: CreateCategoryDto , logoUrl: string , adminId: string) {
        const category = await this.cateogaryModel.findOne({
            name: CreateCategoryDto.name,
        });
        if (category) throw new ConflictException('Category already exists');

        const newCategory = new this.cateogaryModel({
            ...dto,
            logo: logoUrl,
            createdBy: adminId,
        });

        return newCategory.save();
    }

    async update(dto: UpdateCategoryDto , logoUrl: string | undefined, id: string) {
        const updatedPayload = { ...dto };
        if (logoUrl) updatedPayload.logo = logoUrl;

        const updated = await this.cateogaryModel.findByIdAndUpdate(
            id,
            updatedPayload,
            { new: true }
        );
        if (!updated) throw new NotFoundException('Category doc not found...');

        return updated;
    }

    async findAll() {
        return this.cateogaryModel
        .find()
        .populate('createdBy', 'firstName lastName email')
    }

    async findById(id: string) {
        const category = await this.cateogaryModel
        .findById(id)
        .populate('createdBy');
        if (!category) throw new NotFoundException('Category Not Found');
        return category;
    }
    
}
