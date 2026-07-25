import { BadRequestException, Body, Controller, Get, Param, Patch, Post, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { CateogryService } from './cateogry.service';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { CreateCategoryDto } from './dto/create-category-dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { multerOptions } from 'src/common/utils/multer.utils';
import { UpdateCategoryDto } from './dto/update-category-dto';
import { HttpCacheInterceptor } from 'src/cache/interceptors/cache.interceptors';

@Controller('cateogry')
export class CateogryController {
    constructor (private readonly cateogryService: CateogryService) {}

    @Get()
    @UseInterceptors(HttpCacheInterceptor)
    async finalAll() {
        return await this.cateogryService.findAll();
    }

    @Get(':id')
    @UseInterceptors(HttpCacheInterceptor)
    async findById(@Param('id') id: string) {
        return await this.cateogryService.findById(id);
    }

    @Post()
    @UseGuards(AuthGuard)
    @UseInterceptors(FileInterceptor('file' , multerOptions))
    async create (
        @UploadedFile() file: Express.Multer.File,
        @Body()  createCategoryDto: CreateCategoryDto,
        @Req() req: any,
    ) {
        if (!file)
            throw new BadRequestException('a cateogry logo image file is required');

            const logoUrl = `http://localhost:3000/${file.path.replace(/\\/g, '/')}`;
            const adminId = req.user._id;
            return await this.cateogryService.create(createCategoryDto , logoUrl , adminId);
    }

    @Patch(':id')
    @UseGuards(AuthGuard)
    @UseInterceptors(FileInterceptor('file' , multerOptions))
    async update (
        @UploadedFile() file: Express.Multer.File,
        @Body()  updateCategoryDto: UpdateCategoryDto,
        @Param('id') id: string,
        ) {
        let logoUrl: string | undefined;
        if (file) {
            logoUrl = `http://localhost:3000/${file.path.replace(/\\/g, '/')}`;
        }
            return  this.cateogryService.update(updateCategoryDto , logoUrl , id); 
    }
}
