import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Hotel, HotelDocument } from '../schemas/hotel.schema';
import { CreateHotelDto } from '../dtos/create-hotel.dto';
import { UpdateHotelDto } from '../dtos/update-hotel.dto';
import { HolidayService } from 'src/holiday/services/holiday.service';
import { HotelResponseDto } from '../dtos/hotel-response.dto';
@Injectable()
export class HotelService {
  constructor(
    @InjectModel(Hotel.name) private hotelModel: Model<Hotel>,
    private holidayService: HolidayService,
  ) {}

  async create(createHotelDto: CreateHotelDto): Promise<HotelDocument> {
    const createdHotel = new this.hotelModel(createHotelDto);
    return createdHotel.save();
  }

  async findAll(): Promise<HotelDocument[]> {
    return this.hotelModel.find().populate('promotions').exec();
  }

  async findOne(id: string): Promise<HotelDocument> {
    const hotel = await this.hotelModel
      .findById(id)
      .populate('promotions')
      .exec();
    if (!hotel) {
      throw new NotFoundException(`Hotel with ID ${id} not found`);
    }

    return hotel;
  }

  async update(
    id: string,
    updateHotelDto: UpdateHotelDto,
  ): Promise<HotelDocument> {
    const hotel = await this.hotelModel
      .findByIdAndUpdate(id, updateHotelDto, { new: true })
      .exec();

    if (!hotel) {
      throw new NotFoundException(`Hotel with ID ${id} not found`);
    }

    return hotel;
  }

  async remove(id: string): Promise<HotelDocument> {
    const hotel = await this.hotelModel.findByIdAndDelete(id).exec();
    if (!hotel) {
      throw new NotFoundException(`Hotel with ID ${id} not found`);
    }

    return hotel;
  }

  async findAllHolidays(): Promise<HotelResponseDto[]> {
    const hotels = await this.hotelModel.find().populate('promotions').exec();
    return Promise.all(
      hotels.map(async (hotel) => {
        const holidays = await this.holidayService.findForHotel(hotel.country);
        return new HotelResponseDto(hotel, holidays);
      }),
    );
  }

  async findOneHoliday(id: string): Promise<HotelResponseDto> {
    const hotel = await this.hotelModel
      .findById(id)
      .populate('promotions')
      .exec();
    if (!hotel) throw new NotFoundException(`Hotel with ID ${id} not found`);
    const holidays = await this.holidayService.findForHotel(hotel.country);
    return new HotelResponseDto(hotel, holidays);
  }
}
