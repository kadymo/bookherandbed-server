import { Module } from '@nestjs/common';
import { AuthController } from './controllers/auth.controller';
import { AuthService } from './services/auth.service';
import { UserModule } from 'src/user/user.module';
import { Passport } from 'passport';
import { LocalStrategy } from './strategies/local.strategy';

@Module({
  imports: [UserModule, Passport],
  controllers: [AuthController],
  providers: [AuthService, LocalStrategy],
})
export class AuthModule {}
