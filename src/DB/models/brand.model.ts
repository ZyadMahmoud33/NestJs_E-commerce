import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';

@Schema({
  timestamps: true,
})
export class Brand {
    @Prop({
        type: String,
        required: true,
        unique: true,
        trim: true,
    })
    name!: string;

    @Prop({
        type: String,
        required: true,
    })
    logo!: string;

    @Prop({
        type: mongoose.Types.ObjectId,
        ref: 'Cateogary',
        required: true,
    })
    cateogries!: string[];

    @Prop({
        type: mongoose.Types.ObjectId,
        ref: 'User',
        required: true,
    })
    createdBy!: string;
    

}

export const brandSchema = SchemaFactory.createForClass(Brand);
export type HBrandDocument = HydratedDocument<Brand>;
export const BrandModel = MongooseModule.forFeature([
  { name: Brand.name, schema:brandSchema},
])

