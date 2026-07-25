
// import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, NotFoundException } from '@nestjs/common';
// import { Observable } from 'rxjs';
// import { JwtService } from "@nestjs/jwt";
// import { InjectModel } from '@nestjs/mongoose';
// import { HUserDocument, User } from 'src/DB/models/user.model';
// import { Model } from 'mongoose';

// @Injectable()
// export class AuthGuard implements CanActivate {
//     constructor(
//         @InjectModel(User.name) private readonly userModel:Model<HUserDocument>,
//         private jwtService:JwtService
//     ){}
//   async canActivate(
//     context: ExecutionContext,
//   ) {
//     const request = context.switchToHttp().getRequest();
//     const authHeader = request.headers.authorization
//     if(!authHeader)
//         throw new UnauthorizedException("Missing Authorization Header");
//     const token = authHeader.split(" ")[1];
//     if(!token) throw new UnauthorizedException("Invalid Token Format");

//     const payload = this.jwtService.verify(token, {
//         secret: process.env.TOKEN_ACCESS_SECRET_KEY,
//     });

//     const user = await this.userModel.findById(payload.id);
//     if(!user) throw new NotFoundException("User Not Found");
//     request.user = user;

//     return true ;
//   }
// }

import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { JwtService } from "@nestjs/jwt";
import { InjectModel } from '@nestjs/mongoose';
import { HUserDocument, User } from 'src/DB/models/user.model';
import { Model } from 'mongoose';
import { GqlExecutionContext } from '@nestjs/graphql';

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(
        @InjectModel(User.name) private readonly userModel: Model<HUserDocument>,
        private jwtService: JwtService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
     let request: any = context.switchToHttp().getRequest();

    if(!request) {
        const gqlContext = GqlExecutionContext.create(context);
        request = gqlContext.getContext().req;
    }

    const authHeader = request.headers.authorization;
    if (!authHeader)
        throw new UnauthorizedException("Missing Authorization Header");

    const token = authHeader.split(" ")[1];
    if (!token) throw new UnauthorizedException("Invalid Token Format");

    let payload: any;
    try {
        payload = this.jwtService.verify(token, {
            secret: process.env.TOKEN_ACCESS_SECRET_KEY,
        });
    } catch (error) {
        throw new UnauthorizedException("Invalid or expired token");
    }

    const user = await this.userModel.findById(payload.id);
    if (!user) throw new NotFoundException("User Not Found");

    request.user = user;
    request.decoded = payload; 

    return true;
}
}
