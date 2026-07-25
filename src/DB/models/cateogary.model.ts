import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';

@Schema({
  timestamps: true,
})
export class Cateogary {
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
        ref: 'User',
        required: true,
    })
    createdBy!: string;
    

}

export const cateogarySchema = SchemaFactory.createForClass(Cateogary);
export type HCateogaryDocument = HydratedDocument<Cateogary>;
export const CateogaryModel = MongooseModule.forFeature([
  { name: Cateogary.name, schema:cateogarySchema},
])

