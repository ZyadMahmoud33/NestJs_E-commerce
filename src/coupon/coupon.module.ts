import { Module } from '@nestjs/common';
import { CouponService } from './coupon.service';
import { CouponController } from './coupon.controller';
import { UserModel } from 'src/DB/models/user.model';
import { CouponModel } from 'src/DB/models/coupon.model';
import { TokenService } from 'src/common/services/token.service';
import { JwtService } from '@nestjs/jwt';
import { CacheModule } from 'src/cache/cache.module';
import { CouponResolver } from './gql-schema/coupon.resolver';

@Module({
  imports: [UserModel, CouponModel, CacheModule],
  controllers: [CouponController],
  providers: [CouponService, TokenService, JwtService, CouponResolver],
})
export class CouponModule {}
