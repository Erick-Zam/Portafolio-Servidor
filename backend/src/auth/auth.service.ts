
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ProfileService } from 'src/profile/profile.service';
import * as bcrypt from 'bcrypt';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';

@Injectable()
export class AuthService {
  constructor(
    private profileService: ProfileService,
    private jwtService: JwtService,
    private activityLogsService: ActivityLogsService
  ) { }

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.profileService.findByEmail(email);
    if (user && await bcrypt.compare(pass, user.password)) {
      const { password, ...result } = user.toObject();
      return result;
    }
    return null;
  }

  async login(user: any) {
    await this.activityLogsService.log('USER_LOGIN', `Inicio de sesión exitoso: ${user.email}`, user.email);
    const payload = { email: user.email, sub: user._id };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        email: user.email,
        fullName: user.fullName,
        profileImageUrl: user.profileImageUrl
      }
    };
  }

  async loginWithCredentials(loginDto: any) {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      await this.activityLogsService.log('LOGIN_FAILED', `Falló inicio de sesión para: ${loginDto.email}`, 'System');
      throw new UnauthorizedException('Credenciales inválidas');
    }
    return this.login(user);
  }
}
