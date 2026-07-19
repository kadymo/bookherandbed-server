import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  MaxLength,
  IsEnum,
} from 'class-validator';
import { UserRole } from '../enum/user.role';

export class CreateUserDto {
  @IsNotEmpty({ message: 'O username é obrigatório' })
  @IsString()
  @MinLength(3, { message: 'O username deve ter no mínimo 3 caracteres' })
  @MaxLength(30, { message: 'O username deve ter no máximo 30 caracteres' })
  username: string;

  @IsNotEmpty({ message: 'O email é obrigatório' })
  @IsEmail({}, { message: 'Email inválido' })
  email: string;

  @IsNotEmpty({ message: 'A senha é obrigatória' })
  @IsString()
  @MinLength(8, { message: 'A senha deve ter no mínimo 8 caracteres' })
  password: string;

  @IsOptional()
  @IsEnum(UserRole, { message: 'Role deve ser USER ou ADMIN' })
  role?: UserRole;
}
