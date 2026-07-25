import { ObjectType } from '@nestjs/graphql';
import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';


@Schema({
  timestamps: true,
})
export class Coupon {
    @Prop({
        type: String,
        required: true,
        unique: true,
        trim: true,
        uppercase: true,
    })
    code!: string;

    @Prop({
        type: Number,
        required: true,
        min: 1,
        max: 100,
    })
    discountPercentage!: number;

    @Prop({
        type: Date,
        required: true,
    })
    expiryDate!: Date;

    @Prop({
        type: Number,
        required: true,
        min: 1,
    })
    maxUsage!: number;

    @Prop({
        type: Number,
        min: 0,
    })
    usedCount!: number;

    @Prop({
        type: [{ type: mongoose.Schema.Types.ObjectId, ref:'User' }],
        default: [],
    })
    usedBy!: string[];

    @Prop({
        type: mongoose.Schema.Types.ObjectId,
        ref:'User',
        required: true,
    })
    createdBy!: string[];


}

export const couponSchema = SchemaFactory.createForClass(Coupon);
export type HCouponyDocument = HydratedDocument<Coupon>;
export const CouponModel = MongooseModule.forFeature([
  { name: Coupon.name, schema:couponSchema},
])

