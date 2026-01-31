
import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Profile, ProfileDocument } from './entities/profile.entity';
import * as bcrypt from 'bcrypt';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { DashboardService } from '../dashboard/dashboard.service';

@Injectable()
export class ProfileService implements OnModuleInit {
  constructor(
    @InjectModel(Profile.name) private profileModel: Model<ProfileDocument>,
    private activityLogsService: ActivityLogsService,
    private dashboardService: DashboardService
  ) { }

  async onModuleInit() {
    // Seed default admin if not exists
    const count = await this.profileModel.countDocuments();
    if (count === 0) {
      console.log("Creating default admin user...");
      const hashedPassword = await bcrypt.hash("admin123", 10);
      await this.profileModel.create({
        email: "admin@erickvillon.dev",
        password: hashedPassword,
        fullName: "Erick Villon",
        bio: "Full Stack Developer apasionado...",
        profession: "Desarrollador de Software"
      });
    }
  }

  async findByEmail(email: string): Promise<ProfileDocument | undefined> {
    const user = await this.profileModel.findOne({ email }).select('+password').exec();
    return user || undefined;
  }

  async getPublicProfile() {
    // Return the first profile found (assuming single user portfolio)
    return this.profileModel.findOne().exec();
  }

  async update(id: string, updateData: any) {
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }
    const updated = await this.profileModel.findByIdAndUpdate(id, updateData, { new: true });

    // Log meaningful changes
    if (updated) {
      let changes: string[] = [];
      if (updateData.fullName) changes.push('Nombre');
      if (updateData.bio) changes.push('Biografía');
      if (updateData.profession) changes.push('Profesión');
      if (updateData.profileImage) changes.push('Avatar');
      if (updateData.cv) changes.push('Curriculum');
      if (updateData.socialLinks) changes.push('Redes Sociales');
      if (updateData.skills) changes.push('Habilidades');
      if (updateData.password) changes.push('Contraseña');

      const desc = changes.length > 0 ? `Perfil actualizado: ${changes.join(', ')}` : 'Perfil actualizado';
      await this.activityLogsService.log('PROFILE_UPDATE', desc, 'Admin');
    }
    return updated;
  }

  async incrementVisits() {
    const profile = await this.getPublicProfile();
    if (profile) {
      profile.visits = (profile.visits || 0) + 1;
      await this.dashboardService.incrementDailyVisit();
      return profile.save();
    }
  }
}
