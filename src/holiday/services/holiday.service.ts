import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model,  } from 'mongoose';
import { Holiday, HolidayDocument } from '../schemas/holiday.sechema';
import { CreateHolidayDto } from '../dtos/create-holiday.dto';

@Injectable()
export class HolidayService {
  constructor(
    @InjectModel(Holiday.name) private holidayModel: Model<HolidayDocument>,
  ) {}

  async create(createHolidayDto: CreateHolidayDto): Promise<HolidayDocument> {
    if (!createHolidayDto.isGlobal && !createHolidayDto.country) {
      throw new BadRequestException('Country is required for local holidays');
    }
    const created = new this.holidayModel(createHolidayDto);
    return created.save();
  }

  async findForHotel(
    hotelCountry: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<HolidayDocument[]> {
    let query = this.holidayModel.find();

    query = query.or([
      { isGlobal: true },
      { isGlobal: false, country: hotelCountry },
    ]);

    if (startDate && endDate) {
      query = query.and([
        { startDate: { $lte: endDate } },
        { endDate: { $gte: startDate } },
      ]);
    }

    return query.exec();
  }
}
