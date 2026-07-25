import { Module } from '@nestjs/common';
import { ProductService } from './products.service';
import { ProductController } from './products.controller';
import { ProductModel } from 'src/DB/models/products.model';
import { BrandModel } from 'src/DB/models/brand.model';
import { TokenService } from 'src/common/services/token.service';
import { JwtService } from '@nestjs/jwt';
import { CateogaryModel } from 'src/DB/models/cateogary.model';
import { UserModel } from 'src/DB/models/user.model';
import { CacheModule } from 'src/cache/cache.module';

@Module({
  imports: [ProductModel , BrandModel , CateogaryModel, UserModel, CacheModule],
  providers: [ProductService, TokenService, JwtService],
  controllers: [ProductController]
})
export class ProductModule {}
