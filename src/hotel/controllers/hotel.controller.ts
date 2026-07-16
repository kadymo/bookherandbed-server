import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Types } from 'mongoose';
import { HotelService } from '../services/hotel.service';
import { CreateHotelDto } from '../dtos/create-hotel.dto';
import { UpdateHotelDto } from '../dtos/update-hotel.dto';
import { HotelResponseDto } from '../dtos/hotel-response.dto';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';

@ApiTags('hotels')
@Controller('hotels')
export class HotelController {
  constructor(private readonly hotelService: HotelService) {}

  @Post()
  async create(
    @Body() createHotelDto: CreateHotelDto,
  ): Promise<HotelResponseDto> {
    const hotel = await this.hotelService.create(createHotelDto);
    return new HotelResponseDto(hotel);
  }

  @Get()
  async findAll(): Promise<HotelResponseDto[]> {
    const hotels = await this.hotelService.findAll();
    return hotels.map((hotel) => new HotelResponseDto(hotel));
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
  ): Promise<HotelResponseDto> {
    const hotel = await this.hotelService.findOne(id.toString());
    return new HotelResponseDto(hotel);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
    @Body() updateHotelDto: UpdateHotelDto,
  ): Promise<HotelResponseDto> {
    const hotel = await this.hotelService.update(id.toString(), updateHotelDto);
    return new HotelResponseDto(hotel);
  }

  @Delete(':id')
  async remove(
    @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
  ): Promise<HotelResponseDto> {
    const hotel = await this.hotelService.remove(id.toString());
    return new HotelResponseDto(hotel);
  }
}
