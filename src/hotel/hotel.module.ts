import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HotelService } from './services/hotel.service';
import { HotelController } from './controllers/hotel.controller';
import { Hotel, HotelSchema } from './schemas/hotel.schema';
import { PromotionModule } from '../promotion/promotion.module';
import { HolidayModule } from '../holiday/holiday.module';
import { RoomModule } from '../room/room.module';
import { ReservationModule } from '../reservation/reservation.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Hotel.name, schema: HotelSchema }]),
    PromotionModule,
    HolidayModule,
    RoomModule,
    ReservationModule,
  ],
  controllers: [HotelController],
  providers: [HotelService],
})
export class HotelModule {}
