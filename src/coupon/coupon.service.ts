import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Coupon, HCouponyDocument } from 'src/DB/models/coupon.model';
import { Model } from 'mongoose';

@Injectable()
export class CouponService {
  constructor (
    @InjectModel(Coupon.name)
    private readonly couponModel: Model<HCouponyDocument>,
  ) {}

  async create(dto: CreateCouponDto, adminId: string) {
    const cleanCode = dto.code.toUpperCase().trim();

    const existsing = await this.couponModel.findOne({ code: cleanCode });
    if(existsing)
      throw new ConflictException('a coupon with this code already exists');

    const newCoupon = new this.couponModel({
      ...dto,
      code: cleanCode,
      createdBy: adminId,
    });
    return await newCoupon.save();
  }

  async update(id: string, dto: UpdateCouponDto) {
    const updated = await this.couponModel.findByIdAndUpdate(id, dto, {
      new: true,
    });

    if(!updated) throw new NotFoundException('Coupon Not Found');
    return updated;
  }

  async findAll() {
    return this.couponModel
    .find()
    .populate('createdBy', 'firstName lastName email')
  }

  async validateCoupon(code: string, userId: string){
    const coupon = await this.couponModel.findOne({
      code: code.toUpperCase().trim(),
    });
    if(!coupon) throw new NotFoundException('Coupon Not Found');

    if(new Date() > coupon.expiryDate)
      throw new BadRequestException('This coupon code has expired');

    if(coupon.usedCount >= coupon.maxUsage)
      throw new BadRequestException(
    'this coupon has reached its maximum global usage capacity.'
  );

  const hasUsed = coupon.usedBy.map((id) => id.toString()).includes(userId);
    if (hasUsed)
      throw new BadRequestException(
        'you have already redeemed this coupon code once'
      );
  return coupon;
  }

}
