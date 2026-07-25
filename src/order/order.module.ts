import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { UserModel } from 'src/DB/models/user.model';
import { OrderModel } from 'src/DB/models/order.model';
import { ProductModel } from 'src/DB/models/products.model';
import { CartModel } from 'src/DB/models/cart.model';
import { CouponModel } from 'src/DB/models/coupon.model';
import { TokenService } from 'src/common/services/token.service';
import { JwtService } from '@nestjs/jwt';
import { SocketService } from 'src/socket/socket.service';
import { SocketGateway } from 'src/socket/socket.getaway';
import { PaymentService } from 'src/common/services/payment/payment.service';

@Module({
  imports: [UserModel, OrderModel, ProductModel, CartModel, CouponModel],
  controllers: [OrderController],
  providers: [OrderService, TokenService, JwtService, SocketService, SocketGateway, PaymentService],
})
export class OrderModule {}
