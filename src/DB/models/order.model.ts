import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';
import { OrderStatusEnum } from 'src/common/enums/order.enum';
import { PaymentMethodEnum } from 'src/common/enums/payment.enum';

@Schema({
  _id: false,
})
export class OrderItem {
    @Prop({
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Product',   
    })
    product!: string;

    @Prop({
        type: Number,
        required: true,
    })
    quantity!: number;

    @Prop({
        type: Number,
        required: true,
    })
    priceSnapShot!: number;
}

@Schema({
  timestamps: true,
})
export class Order {   
    @Prop({
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    })
    user!: string;

    @Prop({
        type: [OrderItem],
        required: true,
    })
    items!: OrderItem[];

    @Prop({
        type: Number,
        required: true,
    })
    subTotal!: number;

    @Prop({
        type: Number,
        default: 0,
    })
    discountAmount!: number;

    @Prop({
        type: Number,
        required: true,
    })
    finalPrice!: number;

    @Prop({
        type: String,
        enum: Object.values(OrderStatusEnum),
        default: OrderStatusEnum.PENDING,
    })
    status!: string;

    @Prop({
        type: String,
        required: true,
    })
    shippingAddress!: string;

    @Prop({
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Coupon',
    })
    appliedCoupon!: string;

    @Prop({
        type: String,
        enum: {
            values: Object.values(PaymentMethodEnum),
            default: PaymentMethodEnum.CARD,
        },
    })
    payment!: string;

    @Prop({
    type: String,
    })
    intentId?: string;

    @Prop({
    type: String,
    })
    refundId?: string;
}

export const orderSchema = SchemaFactory.createForClass(Order);
export type HOrderDocument = HydratedDocument<Order>;
export const OrderModel = MongooseModule.forFeature([
  { name: Order.name, schema: orderSchema },
]) 