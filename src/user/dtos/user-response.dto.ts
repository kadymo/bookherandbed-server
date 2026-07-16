import { Exclude } from 'class-transformer';
import { UserDocument } from '../schemas/user.schema';
import { UserRole } from '../enum/user.role';

export class UserResponseDto {
  id: string;
  username: string;
  email: string;
  role: UserRole;

  @Exclude()
  passwordHash?: string;

  constructor(entity: UserDocument) {
    this.id = entity._id.toString();
    this.username = entity.username;
    this.email = entity.email;
    this.role = entity.role;
  }
}
