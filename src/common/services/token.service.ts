import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class TokenService {
  constructor(private readonly jwtService: JwtService) {}

  generateAccessToken(payload: { id: string; email: string }): string {
    return this.jwtService.sign(payload, {
      secret: process.env.TOKEN_ACCESS_SECRET_KEY,
      expiresIn: '1d',
    });
  }

  generateRefreshToken(payload: { id: string; email: string }): string {
    return this.jwtService.sign(payload, {
      secret: process.env.TOKEN_REFRESH_SECRET_KEY,
      expiresIn: '7d',
    });
  }

  verifyAccessToken(token: string): { id: string; email: string } {
    try {
      return this.jwtService.verify(token, {
        secret: process.env.TOKEN_ACCESS_SECRET_KEY,
      });
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }

  verifyRefreshToken(token: string): { id: string; email: string } {
    try {
      return this.jwtService.verify(token, {
        secret: process.env.TOKEN_REFRESH_SECRET_KEY,
      });
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }
}