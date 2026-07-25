import { Injectable } from '@nestjs/common';
import { CreateReservationDto } from '../dto/create-reservation.dto';
import { UpdateReservationDto } from '../dto/update-reservation.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Reservation } from '../schema/reservation.schema';
import { Model } from 'mongoose';

@Injectable()
export class ReservationService {
  constructor(
    @InjectModel(Reservation.name) private reservation: Model<Reservation>,
  ) {}
  async create(createReservationDto: CreateReservationDto) {
    return await new this.reservation(createReservationDto).save();
  }

  async findAll() {
    return await this.reservation.find().exec();
  }

  async findUserHistory(userId: string) {
    return await this.reservation
      .find({ userId })
      .sort({ createdAt: -1 })
      .exec();
  }

  findOne(id: string) {
    return this.reservation.findById(id);
  }

  update(id: string, updateReservationDto: UpdateReservationDto) {
    return this.reservation.findOneAndUpdate({ _id: id }, updateReservationDto);
  }

  remove(id: string) {
    return this.reservation.findByIdAndDelete(id);
  }
}
