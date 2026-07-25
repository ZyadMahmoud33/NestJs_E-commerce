import { BadGatewayException, BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, HUserDocument } from '../DB/models/user.model';
import { CreateUserDto } from './dto/createUser.dto';
import { compare, hash } from '../common/security/hash.security';
import { MailService } from 'src/mail/mail.service';
import { ConfirmEmailDto } from './dto/confirm-email.dto';
import { generateOTP } from 'src/common/security/otp.util';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ResendOtpDto } from './dto/resend-otp.dto';
import { LoginDto } from './dto/loginUser.dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<HUserDocument>,
    private readonly mailService: MailService,
    private readonly eventEmitter: EventEmitter2,
    private readonly jwtService: JwtService,

  ) {}

  async signup(createUserDto: CreateUserDto) {
    const existingUser = await this.userModel.findOne({
       email: createUserDto.email,
       });
    if (existingUser)
       throw new ConflictException(
          'An Account with this email address already exists.',
    );

    const hashedPassword = await hash(createUserDto.password)

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOTP = await hash(otp);
    
    const expireTime = new Date();
    expireTime.setMinutes(expireTime.getMinutes() + 5);

        const newUser = new this.userModel({
      ...createUserDto,
      password: hashedPassword,
      confirmEmailOTP: hashedOTP,
      otpExpiresAt: expireTime,
    });

    const saveUser = await newUser.save();
    this.mailService.sendVerificationOtp(saveUser.email, otp);
    return saveUser;
  }

  async confirmEmail(confirmEmailDto: ConfirmEmailDto) {
    const user = await this.userModel.findOne({ email: confirmEmailDto.email });

    if (!user)
       throw new NotFoundException(
      'User not found'
    );


    if (user.confirmEmail)
       throw new BadRequestException(
      'Email already confirmed'
    );


    if (
      !user.confirmEmailOTP||
      !compare(confirmEmailDto.confirmEmailOTP, user.confirmEmailOTP)
    ) 
    throw new BadRequestException(
      'No OTP requested, please resend OTP'
    );

    if ( new Date() > user.otpExpiresAt! ) {
      throw new BadGatewayException(
        'The Verification code has expired. Please request a new one.'
      );
    }

    user.confirmEmail = new Date();
    user.confirmEmailOTP = undefined;
    await user.save();

    return { message: 'Email confirmed successfully' };
  }

  async updatedProfilePic(filePath: string, userId: string) {
    const publicUrl = `http://localhost:3000/${filePath.replace(/\\/g, '/')}`;

    const updatedUser = await this.userModel.findByIdAndUpdate(
      userId,
      { profilePic: publicUrl },
      { new: true },
    );
    if (!updatedUser) throw new NotFoundException('User Account not found');

    return updatedUser;
  }

 async resendOtp(resendOtpDto: ResendOtpDto) {
    const user = await this.userModel.findOne({ email: resendOtpDto.email });
    if (!user) throw new NotFoundException('User not found');
    if (user.confirmEmail) throw new BadRequestException('Email already confirmed');

    const otp = generateOTP();
    user.confirmEmailOTP = await hash(otp);

    const expireTime = new Date();
    expireTime.setMinutes(expireTime.getMinutes() + 5);
    user.otpExpiresAt = expireTime;

    await user.save();

    this.mailService.sendVerificationOtp(user.email, otp);

    return { message: 'OTP resent successfully' };
}

  async login(loginDto: LoginDto) {
    const user = await this.userModel.findOne({ email: loginDto.email });
    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (!user.confirmEmail) throw new BadRequestException('Please confirm your email first');
    const isMatch = await compare(loginDto.password, user.password);    
    if (!isMatch) throw new UnauthorizedException('Invalid credentials');

    const accessToken = this.jwtService.sign(
      { id: user._id, email: user.email },
      {
        secret: process.env.TOKEN_ACCESS_SECRET_KEY,
        expiresIn: '1d',
      },
    );

    const refreshToken = this.jwtService.sign(
      { id: user._id, email: user.email },
      {
        secret: process.env.TOKEN_REFRESH_SECRET_KEY,
        expiresIn: '7d',
      },
    );

    return { message: 'Login successful', accessToken, refreshToken };
}

  async getProfile(req: { user: HUserDocument; decoded: any }) {
  return {
    message: 'Done',
    user: req.user,
    decoded: req.decoded,
  };
}
}