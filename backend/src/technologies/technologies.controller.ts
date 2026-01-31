import { Controller, Get, Post, Body, Put, Param, Delete, UseInterceptors, UploadedFile, UseGuards } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { TechnologiesService } from './technologies.service';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

const storage = diskStorage({
    destination: './uploads/technologies',
    filename: (req, file, cb) => {
        const randomName = Array(32).fill(null).map(() => (Math.round(Math.random() * 16)).toString(16)).join('');
        return cb(null, `${randomName}${extname(file.originalname)}`);
    }
});

@Controller('technologies')
export class TechnologiesController {
    constructor(private readonly technologiesService: TechnologiesService) { }

    @Get()
    findAll() {
        return this.technologiesService.findAll();
    }

    @Post()
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(FileInterceptor('image', { storage }))
    create(@Body() createTechDto: any, @UploadedFile() file: Express.Multer.File) {
        if (file) {
            createTechDto.icon = `/uploads/technologies/${file.filename}`;
        }
        return this.technologiesService.create(createTechDto);
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(FileInterceptor('image', { storage }))
    update(@Param('id') id: string, @Body() updateTechDto: any, @UploadedFile() file: Express.Multer.File) {
        if (file) {
            updateTechDto.icon = `/uploads/technologies/${file.filename}`;
        }
        return this.technologiesService.update(id, updateTechDto);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    remove(@Param('id') id: string) {
        return this.technologiesService.delete(id);
    }
}
