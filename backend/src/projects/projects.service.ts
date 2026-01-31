import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { Project, ProjectDocument } from './entities/project.entity';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectModel(Project.name) private projectModel: Model<ProjectDocument>,
    private activityLogsService: ActivityLogsService
  ) { }

  async create(createProjectDto: CreateProjectDto & { imageUrl?: string }) {
    const createdProject = new this.projectModel(createProjectDto);
    const saved = await createdProject.save();
    await this.activityLogsService.log('PROJECT_CREATE', `Proyecto creado: ${saved.title}`, 'Admin');
    return saved;
  }

  findAll() {
    return this.projectModel.find().exec();
  }

  findOne(id: string) {
    return this.projectModel.findById(id).exec();
  }

  async update(id: string, updateProjectDto: UpdateProjectDto) {
    const updated = await this.projectModel
      .findByIdAndUpdate(id, updateProjectDto, { new: true })
      .exec();
    if (updated) {
      await this.activityLogsService.log('PROJECT_UPDATE', `Proyecto actualizado: ${updated.title}`, 'Admin');
    }
    return updated;
  }

  async remove(id: string) {
    const deleted = await this.projectModel.findByIdAndDelete(id).exec();
    if (deleted) {
      await this.activityLogsService.log('PROJECT_DELETE', `Proyecto eliminado: ${deleted.title}`, 'Admin');
    }
    return deleted;
  }
}
