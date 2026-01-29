
import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Profile, ProfileDocument } from './entities/profile.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class ProfileService implements OnModuleInit {
  constructor(
    @InjectModel(Profile.name) private profileModel: Model<ProfileDocument>,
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
    return this.profileModel.findByIdAndUpdate(id, updateData, { new: true });
  }

  async incrementVisits() {
    const profile = await this.getPublicProfile();
    if (profile) {
      profile.visits = (profile.visits || 0) + 1;
      return profile.save();
    }
  }
}
