import { BadRequestException, Body, Controller, Get, Param, Patch, Post, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ProductService } from './products.service';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { multerOptions } from 'src/common/utils/multer.utils';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { HttpCacheInterceptor } from 'src/cache/interceptors/cache.interceptors';

@Controller('product')
export class ProductController {

    constructor(private readonly productService: ProductService) {}

    @Get ()
    @UseInterceptors(HttpCacheInterceptor)
    async findAll() {
        return this.productService.findAll();
    }

    @Get(':id')
    @UseInterceptors(HttpCacheInterceptor)
    async findById(@Param('id') id: string) {
        return this.productService.findById(id);
    }

    @Post()
    @UseGuards(AuthGuard)
    @UseInterceptors(FileInterceptor('file' , multerOptions))
    async create (
        @UploadedFile() file: Express.Multer.File,
        @Body() createProductDto: CreateProductDto,
        @Req() req: any,
    ) {
        if (!file) throw new BadRequestException('Product image file is required');

        const imageUrl = `http://localhost:3000/${file.path.replace(/\\/g, '/')}`;
        const adminId = req.user._id;
        return await this.productService.create(
            createProductDto ,
            imageUrl ,
            adminId
        );
    }   

    @Patch(':id')
    @UseGuards(AuthGuard)
    @UseInterceptors(FileInterceptor('file' , multerOptions))
    async update (
        @Param('id') id: string,
        @UploadedFile() file: Express.Multer.File,
        @Body() updateProductDto: UpdateProductDto,
    ) {
        let imageUrl: string | undefined;
        
        if (file) {
            imageUrl = `http://localhost:3000/${file.path.replace(/\\/g, '/')}`;
        }
        return await this.productService.update(
            id,
            updateProductDto ,
            imageUrl,
        );
    }   

}


