
import { Controller, Get, Patch, Body, UseInterceptors, UploadedFiles, UseGuards, Post } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';

@Controller('profile')
export class ProfileController {
  constructor(
    private readonly profileService: ProfileService,
    private readonly configService: ConfigService
  ) { }

  @Get()
  getPublicProfile() {
    return this.profileService.getPublicProfile();
  }

  @Post('visit')
  registerVisit() {
    return this.profileService.incrementVisits();
  }

  @Patch()
  @UseInterceptors(FileFieldsInterceptor([
    { name: 'profileImage', maxCount: 1 },
    { name: 'cv', maxCount: 1 },
  ]))
  async update(
    @Body() updateDto: any,
    @UploadedFiles() files: { profileImage?: Express.Multer.File[], cv?: Express.Multer.File[] }
  ) {
    const hostUrl = this.configService.get<string>('HOST_URL');
    let updateData = { ...updateDto };

    // Since we only have one user, we fetch it first
    const currentProfile = await this.profileService.getPublicProfile();

    if (files.profileImage && files.profileImage[0]) {
      updateData.profileImageUrl = `${hostUrl}/uploads/profile/${files.profileImage[0].filename}`;
    }

    if (files.cv && files.cv[0]) {
      updateData.cvUrl = `${hostUrl}/uploads/profile/${files.cv[0].filename}`;
    }

    // Parse socialLinks if it comes as a string (FormData)
    if (updateData.socialLinks && typeof updateData.socialLinks === 'string') {
      try {
        updateData.socialLinks = JSON.parse(updateData.socialLinks);
      } catch (e) {
        console.error("Error parsing socialLinks", e);
      }
    }

    if (!currentProfile) {
      throw new Error("Profile not found");
    }
    return this.profileService.update(currentProfile._id as any, updateData);
  }
}
