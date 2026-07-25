import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards, UseInterceptors } from '@nestjs/common';
import { ReviewService } from './review.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { HttpCacheInterceptor } from 'src/cache/interceptors/cache.interceptors';

@Controller('review')
export class ReviewController {
    constructor (private readonly reviewService: ReviewService) {}

    @Get(':productId')
    @UseInterceptors(HttpCacheInterceptor)
    async findByProduct(@Param('productId') productId: string) {
        return this.reviewService.findByProduct(productId);
    }

    @Post()
     @UseGuards(AuthGuard)
    async createReview(
        @Body() createReviewDto: CreateReviewDto,
        @Req() req: any,
    ) {
        const userId = req.user._id;
        return this.reviewService.create(createReviewDto, userId);
    }

    @Patch(':id')
     @UseGuards(AuthGuard)
    async update (
        @Param('id') id: string,
        @Body() updateReviewDto: UpdateReviewDto,
        @Req() req: any
    ) {
        const userId = req.user._id;
        return this.reviewService.update( id, updateReviewDto, userId)
    }

    @Delete(':id')
    @UseGuards(AuthGuard)
    async delete (
        @Param('id') id: string,
        @Req() req: any
    ) {
        const userId = req.user._id;
        return this.reviewService.delete( id, userId)
    }
}
