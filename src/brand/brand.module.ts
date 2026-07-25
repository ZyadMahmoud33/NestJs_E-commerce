import { Module } from '@nestjs/common';
import { BrandService } from './brand.service';
import { BrandController } from './brand.controller';
import { UserModel } from 'src/DB/models/user.model';
import { CateogaryModel } from 'src/DB/models/cateogary.model';
import { BrandModel } from 'src/DB/models/brand.model';
import { JwtService } from '@nestjs/jwt';
import { TokenService } from 'src/common/services/token.service';
import { CacheModule } from 'src/cache/cache.module';

@Module({
  imports: [UserModel , CateogaryModel, BrandModel, CacheModule],
  providers: [BrandService , JwtService , TokenService],
  controllers: [BrandController]
})
export class BrandModule {}
