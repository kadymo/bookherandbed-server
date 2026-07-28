import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Holiday, HolidaySchema } from 'src/holiday/schemas/holiday.sechema';
import { HolidayService } from 'src/holiday/services/holiday.service';
import { HolidayController } from 'src/holiday/controllers/holiday.controller';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Holiday.name, schema: HolidaySchema }]),
  ],
  controllers: [HolidayController],
  providers: [HolidayService],
  exports: [HolidayService],
})
export class HolidayModule {}
