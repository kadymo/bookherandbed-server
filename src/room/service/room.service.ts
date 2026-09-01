import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateRoomDto } from '../dto/create-room.dto';
import { UpdateRoomDto } from '../dto/update-room.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Room, RoomDocument } from '../schema/room.schema';
import { Model } from 'mongoose';
import { Type } from '../enum/types.enum';

import {
  Reservation,
  reservationDocument,
} from '../../reservation/schema/reservation.schema';
import { Status } from '../../reservation/enum/status.enum';

export interface RoomResponse {
  id: string;
  hotelId: string;
  name: string;
  description?: string;
  type: Type;
  adultCapacity: number;
  childcapacity: number;
  pricePerNight: number;
  amenities: string[];
  images: string[];
}

@Injectable()
export class RoomService {
  constructor(
    @InjectModel(Room.name) private roomModel: Model<RoomDocument>,
    @InjectModel(Reservation.name)
    private reservationModel: Model<reservationDocument>,
  ) {}

  async create(createRoomDto: CreateRoomDto): Promise<RoomResponse> {
    const room = await new this.roomModel(createRoomDto).save();
    return this.mapToResponse(room);
  }

  async findAll(
    hotelId?: string,
    checkIn?: string,
    checkOut?: string,
  ): Promise<RoomResponse[]> {
    const filter = hotelId ? { hotelId } : {};
    const rooms = await this.roomModel.find(filter).exec();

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

    const availableRooms = rooms.filter(
      (r) => !reservedRoomIdsSet.has(r._id.toString()),
    );
    return availableRooms.map((r) => this.mapToResponse(r));
  }

  async findOne(id: string): Promise<RoomResponse> {
    const roomFound = await this.roomModel.findById(id).exec();
    if (!roomFound) {
      throw new NotFoundException(`Room with ID ${id} not found`);
    }
    return this.mapToResponse(roomFound);
  }

  async update(
    id: string,
    updateRoomDto: UpdateRoomDto,
  ): Promise<RoomResponse> {
    const updatedRoom = await this.roomModel
      .findByIdAndUpdate(id, updateRoomDto, { new: true })
      .exec();
    if (!updatedRoom) {
      throw new NotFoundException(`Room with ID ${id} not found`);
    }
    return this.mapToResponse(updatedRoom);
  }

  async remove(id: string): Promise<RoomResponse> {
    const deletedRoom = await this.roomModel.findByIdAndDelete(id).exec();
    if (!deletedRoom) {
      throw new NotFoundException(`Room with ID ${id} not found`);
    }
    return this.mapToResponse(deletedRoom);
  }

  private mapToResponse(r: RoomDocument): RoomResponse {
    return {
      id: r._id.toString(),
      hotelId: r.hotelId,
      name: r.name,
      description: r.description,
      type: r.type,
      adultCapacity: r.adultCapacity,
      childcapacity: r.childcapacity,
      pricePerNight: r.pricePerNight,
      amenities: r.amenities || [],
      images: r.images || [],
    };
  }
}
