import { Module } from '@nestjs/common';
import { HolidayController } from './controllers/holiday.controller';
import { HolidayService } from './services/holiday.service';

@Module({
  controllers: [HolidayController],
  providers: [HolidayService],
})
export class HolidayModule {}
