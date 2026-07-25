import { Module } from '@nestjs/common';
import { ReviewService } from './review.service';
import { ReviewController } from './review.controller';
import { UserModel } from 'src/DB/models/user.model';
import { ReviewModel } from 'src/DB/models/review.model';
import { ProductModel } from 'src/DB/models/products.model';
import { TokenService } from 'src/common/services/token.service';
import { JwtService } from '@nestjs/jwt';
import { CacheModule } from 'src/cache/cache.module';

@Module({
  imports: [UserModel, ReviewModel, ProductModel, CacheModule],
  providers: [ReviewService, TokenService, JwtService],
  controllers: [ReviewController]
})
export class ReviewModule {}
