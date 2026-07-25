import { Module } from '@nestjs/common';
import { CartService } from './cart.service';
import { CartController } from './cart.controller';
import { ProductModel } from 'src/DB/models/products.model';
import { CartModel } from 'src/DB/models/cart.model';
import { UserModel } from 'src/DB/models/user.model';
import { TokenService } from 'src/common/services/token.service';
import { JwtService } from '@nestjs/jwt';
import { CacheModule } from 'src/cache/cache.module';

@Module({
  imports: [ProductModel, CartModel, UserModel, CacheModule],
  providers: [CartService, TokenService, JwtService],
  controllers: [CartController]
})
export class CartModule {}
