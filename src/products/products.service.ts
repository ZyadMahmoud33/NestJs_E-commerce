import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Brand, HBrandDocument } from 'src/DB/models/brand.model';
import { HProductDocument, Product } from 'src/DB/models/products.model';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductService {
    constructor(
        @InjectModel(Product.name)
        private readonly productModel: Model<HProductDocument>,
        @InjectModel(Brand.name) private readonly brandModel: Model<HBrandDocument>,
    ) {}

    private async validateBrandCategoryRelationship(brandId: string, categoryId: string): Promise<void> {
        const brand = await this.brandModel.findById(brandId);  
        if (!brand) 
            throw new NotFoundException(
        `Brand with ID ${brandId} does not exist.`
    );

        const supportedCategoryId = brand.cateogries.map((category) => category.toString());
        if (!supportedCategoryId.includes(categoryId)) 
            throw new NotFoundException(
        `Category with ID ${categoryId} is not supported by brand with ID ${brandId}.`
    );  
         
  }

  async create(
    dto: CreateProductDto,
    imageUrl: string,
    adminId: string,
    ): Promise<HProductDocument> {
    await this.validateBrandCategoryRelationship(dto.brand, dto.category);
    const newProduct = new this.productModel({
        ...dto,
        images: imageUrl,
        createdBy: adminId, 
    });
    return (await newProduct.save()).populate('brand category createdBy');
  }

  async update(
    id: string,
    dto: UpdateProductDto,
    imageUrl?: string,
    ): Promise<HProductDocument | null> {
        const existingProduct = await this.productModel.findById(id);

        if (!existingProduct) {
            throw new NotFoundException(`Product with ID ${id} not found.`);
        }

        if (dto.brand || dto.category) {
            await this.validateBrandCategoryRelationship(
                dto.brand || existingProduct.brand,
                dto.category || existingProduct.category
            );
        }   

        const updatePayload: any = { ...dto };
        if (imageUrl) updatePayload.image = imageUrl;

        const updatedProduct = await this.productModel
        .findByIdAndUpdate(
            id,
            updatePayload,
            { new: true }
        ).populate('brand category createdBy', 'password');

        return updatedProduct;
        
  }

  async findAll() {
    return this.productModel
    .find()
    .populate('brand category createdBy', 'password');
  }

  async findById(id: string) {
    const product = await this.productModel
    .findById(id)
    .populate('brand category createdBy', 'password');
    if (!product) {
        throw new NotFoundException(`Product with ID ${id} not found.`);
    }
    return product;
  }

}
