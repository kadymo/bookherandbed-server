import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../../user/schemas/user.schema';
import { UserService } from '../../user/services/user.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(
    email: string,
    pass: string,
  ): Promise<Omit<User, 'passwordHash'> | null> {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isPasswordValid = await bcrypt.compare(pass, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const plainUser = user.toObject();
    const result = { ...plainUser } as Partial<typeof plainUser>;
    delete result.passwordHash;

    return result as Omit<User, 'passwordHash'>;
  }

  async login(user: Omit<User, 'passwordHash'> & { _id?: string }) {
    const payload = {
      username: user.username,
      sub: user._id?.toString() ?? '',
    };
    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }
}
