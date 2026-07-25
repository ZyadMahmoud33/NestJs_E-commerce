// import { Module } from '@nestjs/common';
// import { AuthService } from './auth.service';
// import { AuthController } from './auth.controller';
// import {  UserModel } from '../DB/models/user.model';
// import { MailModule } from 'src/mail/mail.module';

// @Module({
//   imports: [UserModel , MailModule],
//   controllers: [AuthController],
//   providers: [AuthService],
// })
// export class AuthModule {}

import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UserModel } from '../DB/models/user.model';
import { MailModule } from 'src/mail/mail.module';
import { AuthGuard } from 'src/common/guards/auth.guard';

@Module({
  imports: [
    UserModel,
    MailModule,
    JwtModule.register({}),
  ],
  controllers: [AuthController],
  providers: [AuthService , AuthGuard],
})
export class AuthModule {}