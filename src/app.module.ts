import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TerminusModule } from '@nestjs/terminus';
import { HttpModule } from '@nestjs/axios';
import { LoggerModule } from 'nestjs-pino';
import { HotelModule } from './hotel/hotel.module';
import { MongooseModule } from '@nestjs/mongoose';
import { PromotionModule } from './promotion/promotion.module';
import { UserModule } from './user/user.module';

import { AppController } from './app.controller';
import { HealthController } from './health/health.controller';

import { AppService } from './app.service';
import { RoomModule } from './room/room.module';
import { ReservationModule } from './reservation/reservation.module';
import { AuthModule } from './auth/auth.module';
import { HolidayModule } from './holiday/holiday.module';
import { CloudinaryModule } from './cloudinary/cloudinary.module';
import { UploadModule } from './upload/upload.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/bookher-and-bed',
    ),
    HotelModule,
    UserModule,
    PromotionModule,
    TerminusModule,
    HttpModule,
    LoggerModule.forRoot({
      pinoHttp: {
        transport: {
          target: 'pino-pretty',
        },
      },
    }),
    RoomModule,
    ReservationModule,
    AuthModule,
    HolidayModule,
    CloudinaryModule,
    UploadModule,
  ],
  controllers: [AppController, HealthController],
  providers: [AppService],
})
export class AppModule {}
