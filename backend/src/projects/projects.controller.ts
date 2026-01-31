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
  UseGuards,
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { FileInterceptor } from '@nestjs/platform-express';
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
  @UseInterceptors(FileInterceptor('image'))
  create(
    @Body() createProjectDto: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const hostUrl = this.configService.get<string>('HOST_URL');
    const imageUrl = file ? `${hostUrl}/uploads/projects/${file.filename}` : undefined;

    if (createProjectDto.features && typeof createProjectDto.features === 'string') {
      try {
        createProjectDto.features = JSON.parse(createProjectDto.features);
      } catch (e) { }
    }

    return this.projectsService.create({
      ...createProjectDto,
      imageUrl,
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
  @UseInterceptors(FileInterceptor('image'))
  update(
    @Param('id') id: string,
    @Body() updateProjectDto: any,
    @UploadedFile() file: Express.Multer.File
  ) {
    const hostUrl = this.configService.get<string>('HOST_URL');

    if (file) {
      updateProjectDto.imageUrl = `${hostUrl}/uploads/projects/${file.filename}`;
    }

    if (updateProjectDto.features && typeof updateProjectDto.features === 'string') {
      try {
        updateProjectDto.features = JSON.parse(updateProjectDto.features);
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
