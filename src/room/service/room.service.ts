import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateRoomDto } from '../dto/create-room.dto';
import { UpdateRoomDto } from '../dto/update-room.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Room, RoomDocument } from '../schema/room.schema';
import { Model } from 'mongoose';

@Injectable()
export class RoomService {
  constructor(@InjectModel(Room.name) private roomModel: Model<Room>) {}

  async create(createRoomDto: CreateRoomDto): Promise<RoomDocument> {
    return await new this.roomModel(createRoomDto).save();
  }

  findAll(): Promise<RoomDocument[]> {
    return this.roomModel.find().exec();
  }

  async findOne(id: string) {
    const roomFound = await this.roomModel.findById(id).exec();
    if (!roomFound) {
      throw new NotFoundException(`User not found ${id}`);
    }
    return roomFound;
  }

  async update(id: string, updateRoomDto: UpdateRoomDto) {
    return this.roomModel.findOneAndUpdate({ _id: id }, updateRoomDto);
  }

  async remove(id: string) {
    await this.roomModel.findByIdAndDelete(id);
  }
}
