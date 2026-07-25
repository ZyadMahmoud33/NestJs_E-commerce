import { Module } from '@nestjs/common';
import { CateogryService } from './cateogry.service';
import { CateogryController } from './cateogry.controller';
import { UserModel } from 'src/DB/models/user.model';
import { CateogaryModel } from 'src/DB/models/cateogary.model';
import { TokenService } from 'src/common/services/token.service';
import { JwtService } from '@nestjs/jwt';
import { CacheModule } from 'src/cache/cache.module';

@Module({
  imports: [UserModel, CateogaryModel,CacheModule ],
  providers: [CateogryService, TokenService, JwtService],
  controllers: [CateogryController]
})
export class CateogryModule {}
