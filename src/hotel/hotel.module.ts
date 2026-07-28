import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HotelService } from './services/hotel.service';
import { HotelController } from './controllers/hotel.controller';
import { Hotel, HotelSchema } from './schemas/hotel.schema';
import { PromotionModule } from '../promotion/promotion.module';
import { HolidayModule } from 'src/holiday/holiday.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Hotel.name, schema: HotelSchema }]),
    PromotionModule,
    HolidayModule,
  ],
  controllers: [HotelController],
  providers: [HotelService],
})
export class HotelModule {}
