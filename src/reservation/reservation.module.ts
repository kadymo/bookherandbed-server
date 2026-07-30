import { Module } from '@nestjs/common';
import { ReservationService } from './service/reservation.service';
import { ReservationController } from './controller/reservation.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Reservation, ReservationSchema } from './schema/reservation.schema';
import { PromotionModule } from '../promotion/promotion.module';
import { HolidayModule } from 'src/holiday/holiday.module';
import { Hotel, HotelSchema } from '../hotel/schemas/hotel.schema';
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Reservation.name, schema: ReservationSchema },
      { name: Hotel.name, schema: HotelSchema },
    ]),
    PromotionModule,
    HolidayModule,
  ],
  controllers: [ReservationController],
  providers: [ReservationService],
  exports: [MongooseModule, ReservationService],
})
export class ReservationModule {}
