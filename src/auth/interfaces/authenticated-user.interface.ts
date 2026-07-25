import { UserRole } from 'src/user/enum/user.role';

export interface AuthenticatedUser {
  id: string;
  username: string;
  email: string;
  role: UserRole;
}
