import { BadRequestException, Body, Controller, Get, Param, Patch, Post, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { BrandService } from './brand.service';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { multerOptions } from 'src/common/utils/multer.utils';
import { CreateBrandDto } from './dto/create-brand-dto';
import { UpdateBrandDto } from './dto/update-brand-dto';
import { HttpCacheInterceptor } from 'src/cache/interceptors/cache.interceptors';

@Controller('brand')
export class BrandController {
    constructor (private readonly brandService: BrandService) {}
    
        @Get()
        @UseInterceptors(HttpCacheInterceptor)
        async findAll() {
            return await this.brandService.findAll();
        }
    
        @Get(':id')
        @UseInterceptors(HttpCacheInterceptor)
        async findById(@Param('id') id: string) {
            return await this.brandService.findById(id);
        }
    
        @Post()
        @UseGuards(AuthGuard)
        @UseInterceptors(FileInterceptor('file' , multerOptions))
        async create (
            @UploadedFile() file: Express.Multer.File,
            @Body()  createBrandDto: CreateBrandDto,
            @Req() req: any,
        ) {
            if (!file)
                throw new BadRequestException('a brand logo image file is required');
    
                const logoUrl = `http://localhost:3000/${file.path.replace(/\\/g, '/')}`;
                const adminId = req.user._id;
                return await this.brandService.create(createBrandDto , logoUrl , adminId);
        }
    
        @Patch(':id')
        @UseGuards(AuthGuard)
        @UseInterceptors(FileInterceptor('file' , multerOptions))
        async update (
            @UploadedFile() file: Express.Multer.File,
            @Body()  updateBrandDto: UpdateBrandDto,
            @Param('id') id: string,
            ) {
            let logoUrl: string | undefined;
            if (file) {
                logoUrl = `http://localhost:3000/${file.path.replace(/\\/g, '/')}`;
            }
                return  this.brandService.update(updateBrandDto , id , logoUrl); 
        }
}
