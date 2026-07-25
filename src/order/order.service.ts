import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { InjectModel } from '@nestjs/mongoose';
import { HOrderDocument, Order } from 'src/DB/models/order.model';
import { Model } from 'mongoose';
import { Cart, HCartDocument } from 'src/DB/models/cart.model';
import { HProductDocument, Product } from 'src/DB/models/products.model';
import { Coupon, HCouponyDocument } from 'src/DB/models/coupon.model';
import { OrderStatusEnum } from 'src/common/enums/order.enum';
import { PaymentMethodEnum } from 'src/common/enums/payment.enum';
import { SocketService } from 'src/socket/socket.service';
import { PaymentService } from 'src/common/services/payment/payment.service';
import Stripe from 'stripe';

@Injectable()
export class OrderService {
  constructor(
    @InjectModel(Order.name)
    private readonly orderModel: Model<HOrderDocument>,
    @InjectModel(Cart.name)
    private readonly cartModel: Model<HCartDocument>,
    @InjectModel(Product.name)
    private readonly productModel: Model<HProductDocument>,
    @InjectModel(Coupon.name)
    private readonly couponModel: Model<HCouponyDocument>,
    private readonly socketService: SocketService,
    private readonly paymentService: PaymentService,
  ) {}

  async checkout(userId: string, dto: CreateOrderDto) {
    const cart = await this.cartModel.findOne({
      user: userId,
    });
    if (!cart || cart.items.length === 0)
      throw new BadRequestException(
        'Your checkout pipileine failed: cart is currently empty.',
      );

    const orderItem: any[] = [];
    let calculatedSubTotal = 0;

    for (const item of cart.items) {
      const dbProduct = await this.productModel.findById(item.product);
      if (!dbProduct)
        throw new NotFoundException(
          `Checkout aboted. Product ID ${item.product} not longer exists`,
        );
      if (dbProduct.stock < item.quantity)
        throw new NotFoundException(
          `Isufficient stock for item: ${dbProduct.name}. stored stock: ${dbProduct.stock}`,
        );
      calculatedSubTotal += Number(dbProduct.price) * item.quantity;

      orderItem.push({
        product: item.product,
        quantity: item.quantity,
        priceSnapShot: dbProduct.price,
      });
    }

    let discountAmount = 0;
    let targetCoupon: HCouponyDocument | null = null;
    if (dto.couponCode) {
      targetCoupon = await this.couponModel.findOne({
        code: dto.couponCode?.toUpperCase().trim(),
      });
      if (!targetCoupon)
        throw new NotFoundException('This coupon code provided is invalid');

      if (new Date() > targetCoupon.expiryDate)
        throw new BadRequestException('This coupon has expired');

      if (targetCoupon.usedCount >= targetCoupon.maxUsage)
        throw new BadRequestException('Coupon usage cap hit.');

      if (targetCoupon.usedBy.some((id) => id.toString().includes(userId)))
        throw new BadRequestException(
          'You have already used this coupon once.',
        );
      discountAmount =
        (calculatedSubTotal * targetCoupon.discountPercentage) / 100;
    }
    const finalPrice = calculatedSubTotal - discountAmount;

    for (const item of orderItem) {
      const updateProduct = await this.productModel
        .findByIdAndUpdate(
          item.product,
          { $inc: { stock: -item.quantity } },
          { new: true },
        )
        .exec();

      if (updateProduct) {
        if (updateProduct.stock <= 5 && updateProduct.stock > 0) {
          this.socketService.emitToRoom(
            `product:${updateProduct._id}`,
            'lowStockAlert',
            {
              productId: updateProduct._id,
              productName: updateProduct.name,
              currentStock: updateProduct.stock,
              message: `Running low! only ${updateProduct.stock} left of ${updateProduct.name}`,
            },
          );
          console.log(
            `[Stock Alert] Low stock room broadcast sent for product:${updateProduct._id} (Remaning: ${updateProduct.stock}) `,
          );
        }
        if (updateProduct.stock === 0) {
          this.socketService.emitToAll('productSoldOut', {
            productId: updateProduct._id,
            productName: updateProduct.name,
            message: `${updateProduct.name} is now completely out of stock`,
          });
          console.log(
            `[Socket Alert] Sold out global broadcast send for${updateProduct.name}`,
          );
        }
      }
    }

    if (targetCoupon) {
      await this.couponModel.findByIdAndUpdate(targetCoupon._id, {
        $inc: { usedCount: 1 },
        $push: { usedBy: userId },
      });
    }

    const order = new this.orderModel({
      user: userId,
      items: orderItem,
      subTotal: calculatedSubTotal,
      discountAmount,
      finalPrice,
      shippingAddress: dto.shippingAddress,
      appliedCoupon: targetCoupon?._id || null,
      status: OrderStatusEnum.PENDING,
      payment: PaymentMethodEnum.CARD,
    });

    await order.save();

    cart.items = [];
    cart.totalPrice = 0;
    await cart.save();

    return order;
  }

// باقي الـ imports

async createCheckoutSession(orderId: string, userId: string) {
    const order = await this.orderModel
      .findOne({
        _id: orderId,
        user: userId,
        status: OrderStatusEnum.PENDING,
        payment: PaymentMethodEnum.CARD,
      })
      .populate([
        { path: 'user' },
        { path: 'appliedCoupon' },
        { path: 'items.product' },
      ]);

    if (!order) throw new NotFoundException('Order Not Found');

    const line_items = order.items.map((item: any) => ({
      price_data: {
        currency: 'egp',
        product_data: {
          name: item.product?.name || 'Product',
        },
        unit_amount: Math.round(item.priceSnapShot * 100),
      },
      quantity: item.quantity,
    }));

    let discounts: Stripe.Checkout.SessionCreateParams.Discount[] = [];

    if (order.discountAmount > 0 && order.appliedCoupon) {
      const appliedCoupon = order.appliedCoupon as any;
      const stripeCoupon = await this.paymentService.createCoupon({
        duration: 'once',
        currency: 'egp',
        percent_off: appliedCoupon.discountPercentage,
      });
      discounts = [{ coupon: stripeCoupon.id }];
    }

    const session = await this.paymentService.checkoutSession({
      customer_email: (order.user as any).email,
      line_items,
      discounts,
      metadata: {
        orderId: order._id.toString(),
        userId: userId.toString(),
      },
    });

    return session;
}

async createPaymentIntent(orderId: string, userId: string) {
    const order = await this.orderModel.findOne({
      _id: orderId,
      user: userId,
      status: OrderStatusEnum.PENDING,
      payment: PaymentMethodEnum.CARD,
    });

    if (!order) throw new NotFoundException('Order Not Found');

    const paymentIntent = await this.paymentService.createPaymentIntent({
      amount: Math.round(order.finalPrice * 100),
      currency: 'egp',
      automatic_payment_methods: { enabled: true },
      metadata: {
        orderId: order._id.toString(),
        userId: userId.toString(),
      },
    });

    order.intentId = paymentIntent.id;   
    await order.save(); 

    return paymentIntent;
}

async refundOrder(orderId: string, userId: string) {
    const order = await this.orderModel.findOne({
      _id: orderId,
      user: userId,
    });

    if (!order) throw new NotFoundException('Order Not Found');

    if (!order.intentId)
      throw new BadRequestException(
        'No payment found for this order to refund',
      );

    if (order.status === OrderStatusEnum.REFUNDED)
      throw new BadRequestException('This order has already been refunded');

    const refund = await this.paymentService.createRefund({
      payment_intent: order.intentId,
    });

    order.status = OrderStatusEnum.REFUNDED;
    order.refundId = refund.id;
    await order.save();

    return refund;
}

  findAll() {
    return 'This action returns all order';
  }
}