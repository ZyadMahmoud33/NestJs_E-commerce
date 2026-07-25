import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards } from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { Types } from 'mongoose';
import { HUserDocument } from 'src/DB/models/user.model';

@Controller('order')
@UseGuards(AuthGuard)
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post('checkout')
  create(@Body() dto: CreateOrderDto, @Req() req: any) {
    const userId = req.user._id
    return this.orderService.checkout(userId, dto);
  }

  @Post('checkout/:orderId')
@UseGuards(AuthGuard)
async createCheckoutSession(
    @Param('orderId') orderId: string,
    @Req() req: any,
) {
    const userId = req.user._id;
    return await this.orderService.createCheckoutSession(orderId, userId);
}

@Post('payment-intent/:orderId')
@UseGuards(AuthGuard)
async createPaymentIntent(
    @Param('orderId') orderId: string,
    @Req() req: any,
) {
    const userId = req.user._id;
    return await this.orderService.createPaymentIntent(orderId, userId);
}

@Post('refund/:orderId')
@UseGuards(AuthGuard)
async refundOrder(
    @Param('orderId') orderId: string,
    @Req() req: any,
) {
    const userId = req.user._id;
    return await this.orderService.refundOrder(orderId, userId);
}



  @Get()
  findAll() {
    return this.orderService.findAll();
  }

}
