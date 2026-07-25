
import { BadGatewayException, Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class preAuthMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    if(!req.headers.authorization)
        throw new BadGatewayException ("Missing Authorization Header");
    next();
  }
}
