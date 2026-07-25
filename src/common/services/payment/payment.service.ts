import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';

@Injectable()
export class PaymentService {
    private stripe: Stripe;

    constructor() {
        this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);
    }

    async checkoutSession({
        success_url = process.env.SUCCESS_URL as string,
        cancel_url = process.env.CANCEL_URL as string,
        mode = 'payment',
        discounts = [],
        metadata = {},
        line_items,
        customer_email,
    }: Stripe.Checkout.SessionCreateParams) {
        const session = await this.stripe.checkout.sessions.create({
            customer_email,
            success_url,
            cancel_url,
            line_items,
            mode,
            discounts,
            metadata,
        });
        return session;
    }

    async createCoupon(data: Stripe.CouponCreateParams) {
        const coupon = await this.stripe.coupons.create(data);
        return coupon;
    }

    async createPaymentIntent(data: Stripe.PaymentIntentCreateParams) {
        const paymentIntent = await this.stripe.paymentIntents.create(data);
        return paymentIntent;
    }

    async confirmPaymentIntent(paymentIntentId: string, paymentMethodId: string) {
        const paymentIntent = await this.stripe.paymentIntents.confirm(
            paymentIntentId,
            { payment_method: paymentMethodId },
        );
        return paymentIntent;
    }

    async createRefund(data: Stripe.RefundCreateParams) {
        const refund = await this.stripe.refunds.create(data);
        return refund;
    }
}