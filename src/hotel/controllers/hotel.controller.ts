import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Types } from 'mongoose';
import { HotelService } from '../services/hotel.service';
import { CreateHotelDto } from '../dtos/create-hotel.dto';
import { UpdateHotelDto } from '../dtos/update-hotel.dto';
import { FilterHotelDto } from '../dtos/filter-hotel.dto';
import { HotelResponseDto } from '../dtos/hotel-response.dto';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../user/enum/user.role';

@ApiTags('hotels')
@Controller('hotels')
export class HotelController {
  constructor(private readonly hotelService: HotelService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async create(
    @Body() createHotelDto: CreateHotelDto,
  ): Promise<HotelResponseDto> {
    const hotel = await this.hotelService.create(createHotelDto);
    return new HotelResponseDto(hotel);
  }

  @Get()
  async findAll(
    @Query() filterDto: FilterHotelDto,
  ): Promise<HotelResponseDto[]> {
    const hotels = await this.hotelService.findAll(filterDto);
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
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async update(
    @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
    @Body() updateHotelDto: UpdateHotelDto,
  ): Promise<HotelResponseDto> {
    const hotel = await this.hotelService.update(id.toString(), updateHotelDto);
    return new HotelResponseDto(hotel);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async remove(
    @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
  ): Promise<HotelResponseDto> {
    const hotel = await this.hotelService.remove(id.toString());
    return new HotelResponseDto(hotel);
  }
}
