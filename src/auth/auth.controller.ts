import { Controller, Post, Body, Patch, ValidationPipe, HttpCode, HttpStatus, UseGuards, Req, Get } from '@nestjs/common';
import { CreateUserDto } from './dto/createUser.dto';
import { AuthService } from './auth.service';
import { ConfirmEmailDto } from './dto/confirm-email.dto';
import { AuthGuard } from 'src/common/guards/auth.guard'; 
import { ResendOtpDto } from './dto/resend-otp.dto';
import { LoginDto } from './dto/loginUser.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  async signup(@Body() createUserDto: CreateUserDto) {
    const user = await this.authService.signup(createUserDto);
    return {
      success: true,
      message:
         'Signup Successfuly. Please check your inbox for verfication code.',
         user: user,
    }
  }

  
  @Patch('confirm-email')
  async confirmEmail(@Body() dto: ConfirmEmailDto) {   
  return await this.authService.confirmEmail(dto);
  }

  @Patch('resend-otp')
  async resendOtp(@Body() resendOtp: ResendOtpDto) {
    return await this.authService.resendOtp(resendOtp);
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return await this.authService.login(loginDto);
  }

 @Get('profile')
@UseGuards(AuthGuard)
async getProfile(@Req() req: any) {
  return await this.authService.getProfile(req);
}
}