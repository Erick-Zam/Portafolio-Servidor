import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  UseGuards,
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { FileInterceptor, FileFieldsInterceptor } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('projects')
export class ProjectsController {
  constructor(
    private readonly projectsService: ProjectsService,
    private readonly configService: ConfigService,
  ) { }

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileFieldsInterceptor([
    { name: 'image', maxCount: 1 },
    { name: 'gallery', maxCount: 10 }
  ]))
  create(
    @Body() createProjectDto: any,
    @UploadedFiles() files: { image?: Express.Multer.File[], gallery?: Express.Multer.File[] },
  ) {
    const hostUrl = this.configService.get<string>('HOST_URL');

    let imageUrl: string | undefined;
    if (files && files.image && files.image[0]) {
      imageUrl = `${hostUrl}/uploads/projects/${files.image[0].filename}`;
    }

    let gallery: string[] = [];
    if (files && files.gallery) {
      gallery = files.gallery.map(f => `${hostUrl}/uploads/projects/${f.filename}`);
    }

    if (createProjectDto.features && typeof createProjectDto.features === 'string') {
      try {
        createProjectDto.features = JSON.parse(createProjectDto.features);
      } catch (e) { }
    }

    if (createProjectDto.architecture && typeof createProjectDto.architecture === 'string') {
      try {
        createProjectDto.architecture = JSON.parse(createProjectDto.architecture);
      } catch (e) { }
    }

    return this.projectsService.create({
      ...createProjectDto,
      imageUrl,
      gallery
    });
  }

  @Get()
  findAll() {
    return this.projectsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.projectsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileFieldsInterceptor([
    { name: 'image', maxCount: 1 },
    { name: 'gallery', maxCount: 10 }
  ]))
  async update(
    @Param('id') id: string,
    @Body() updateProjectDto: any,
    @UploadedFiles() files: { image?: Express.Multer.File[], gallery?: Express.Multer.File[] }
  ) {
    const hostUrl = this.configService.get<string>('HOST_URL');

    if (files && files.image && files.image[0]) {
      updateProjectDto.imageUrl = `${hostUrl}/uploads/projects/${files.image[0].filename}`;
    }

    if (files && files.gallery) {
      // If uploading new gallery images, we (for now) replace or append? 
      // A common pattern without complex logic is to just ADD them to the list 
      // OR the user might want a way to delete. 
      // For simplicity: If "gallery" is sent, we add to it. 
      // BUT `updateProjectDto` is just a partial.
      // Let's assume we append to existing gallery in the service OR let the service handle it.
      // Actually, typically we construct the array here. 
      // Since we can't easily "remove" files via this method without extra logic, 
      // let's assume this adds new images.
      // Wait, if I want to overwrite, I need a flag. 
      // Let's just create the array of NEW urls. 
      // The service (Mongoose `findByIdAndUpdate`) will just set `gallery` if I pass it, replacing it.
      // So this would REPLACE the gallery if I pass `gallery`.
      // If I want to append, I should do it in service or fetch first.
      // Given complexity, let's just fetch first here to append.

      const newImages = files.gallery.map(f => `${hostUrl}/uploads/projects/${f.filename}`);

      // We need to fetch current to append? Or `findByIdAndUpdate` with `$push`?
      // Service.update uses `findByIdAndUpdate(..., updateData)`.
      // So passing `gallery` will overwrite.
      // To support append, I'd need to change service.
      // Valid workaround: Fetch here.
      const current = await this.projectsService.findOne(id);
      const currentGallery = current?.gallery || [];
      updateProjectDto.gallery = [...currentGallery, ...newImages];
    }

    // Parsing logic...
    if (updateProjectDto.features && typeof updateProjectDto.features === 'string') {
      try {
        updateProjectDto.features = JSON.parse(updateProjectDto.features);
      } catch (e) { }
    }

    if (updateProjectDto.architecture && typeof updateProjectDto.architecture === 'string') {
      try {
        updateProjectDto.architecture = JSON.parse(updateProjectDto.architecture);
      } catch (e) { }
    }

    return this.projectsService.update(id, updateProjectDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.projectsService.remove(id);
  }
}
