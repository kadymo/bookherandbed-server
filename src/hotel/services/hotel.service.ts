import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Hotel, HotelDocument } from '../schemas/hotel.schema';
import { CreateHotelDto } from '../dtos/create-hotel.dto';
import { UpdateHotelDto } from '../dtos/update-hotel.dto';
import { FilterHotelDto } from '../dtos/filter-hotel.dto';
import { HolidayService } from '../../holiday/services/holiday.service';
import { HotelResponseDto } from '../dtos/hotel-response.dto';
import { Room, RoomDocument } from '../../room/schema/room.schema';
import {
  Reservation,
  reservationDocument,
} from '../../reservation/schema/reservation.schema';
import { Status } from '../../reservation/enum/status.enum';

@Injectable()
export class HotelService {
  constructor(
    @InjectModel(Hotel.name) private hotelModel: Model<HotelDocument>,
    @InjectModel(Room.name) private roomModel: Model<RoomDocument>,
    @InjectModel(Reservation.name)
    private reservationModel: Model<reservationDocument>,
    private holidayService: HolidayService,
  ) {}

  async create(createHotelDto: CreateHotelDto): Promise<HotelDocument> {
    const createdHotel = new this.hotelModel(createHotelDto);
    return createdHotel.save();
  }

  async findAll(filterDto?: FilterHotelDto): Promise<HotelDocument[]> {
    const {
      checkIn,
      checkOut,
      minPrice,
      maxPrice,
      city,
      country,
      guests,
      adults,
      children,
      name,
    } = filterDto || {};

    if ((checkIn && !checkOut) || (!checkIn && checkOut)) {
      throw new BadRequestException(
        'Both checkIn and checkOut dates must be provided',
      );
    }

    const query: Record<string, unknown> = {};

    if (name) {
      query.$or = [
        { name: { $regex: name, $options: 'i' } },
        { city: { $regex: name, $options: 'i' } },
        { country: { $regex: name, $options: 'i' } },
      ];
    }
    if (city) {
      query.city = { $regex: city, $options: 'i' };
    }
    if (country) {
      query.country = { $regex: country, $options: 'i' };
    }

    const candidateHotels = await this.hotelModel
      .find(query)
      .populate('promotions')
      .exec();

    if (
      !checkIn &&
      !checkOut &&
      minPrice === undefined &&
      maxPrice === undefined &&
      guests === undefined &&
      adults === undefined &&
      children === undefined
    ) {
      return candidateHotels;
    }

    const reservedRoomIdsSet = new Set<string>();
    if (checkIn && checkOut) {
      const overlappingReservations = await this.reservationModel
        .find({
          status: { $ne: Status.CANCELLED },
          $and: [
            { startDate: { $lt: checkOut } },
            { endDate: { $gt: checkIn } },
          ],
        })
        .exec();

      for (const res of overlappingReservations) {
        if (res.roomIds && Array.isArray(res.roomIds)) {
          res.roomIds.forEach((id) => reservedRoomIdsSet.add(id.toString()));
        }
      }
    }

    const hotelIds = candidateHotels.map((h) => h._id.toString());
    const allRooms = await this.roomModel
      .find({ hotelId: { $in: hotelIds } })
      .exec();

    // Applying date and price filters
    const validRooms = allRooms.filter((room) => {
      const roomIdStr = room._id.toString();
      if (checkIn && checkOut && reservedRoomIdsSet.has(roomIdStr)) {
        return false;
      }
      if (minPrice !== undefined && room.pricePerNight < minPrice) {
        return false;
      }
      if (maxPrice !== undefined && room.pricePerNight > maxPrice) {
        return false;
      }
      return true;
    });

    const hotelRoomsMap = new Map<string, RoomDocument[]>();
    for (const room of validRooms) {
      const hId = room.hotelId.toString();
      if (!hotelRoomsMap.has(hId)) {
        hotelRoomsMap.set(hId, []);
      }
      hotelRoomsMap.get(hId)!.push(room);
    }

    // Applying single-room capacity filter (hotel must have at least one room supporting the requested capacity)
    const filteredHotels = candidateHotels.filter((hotel) => {
      const hId = hotel._id.toString();
      const rooms = hotelRoomsMap.get(hId) || [];

      if (rooms.length === 0) {
        return false;
      }

      if (adults !== undefined || children !== undefined) {
        const reqAdults = adults !== undefined ? adults : 0;
        const reqChildren = children !== undefined ? children : 0;

        const hasSuitableRoom = rooms.some(
          (room) =>
            (room.adultCapacity || 0) >= reqAdults &&
            (room.childcapacity || 0) >= reqChildren,
        );

        if (!hasSuitableRoom) {
          return false;
        }
      } else if (guests !== undefined) {
        const totalCapacity = rooms.reduce(
          (sum, room) =>
            sum + (room.adultCapacity || 0) + (room.childcapacity || 0),
          0,
        );
        if (totalCapacity < guests) {
          return false;
        }
      }

      return true;
    });

    return filteredHotels;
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
