import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateReservationDto } from '../dto/create-reservation.dto';
import { UpdateReservationDto } from '../dto/update-reservation.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Reservation, reservationDocument } from '../schema/reservation.schema';
import { Model } from 'mongoose';

@Injectable()
export class ReservationService {
  constructor(
    @InjectModel(Reservation.name)
    private readonly reservationModel: Model<reservationDocument>,
  ) {}

  async create(
    createReservationDto: CreateReservationDto,
  ): Promise<reservationDocument> {
    return await new this.reservationModel(createReservationDto).save();
  }

  async findAll(): Promise<reservationDocument[]> {
    return await this.reservationModel.find().exec();
  }

  async findOne(id: string): Promise<reservationDocument> {
    const reservation = await this.reservationModel.findById(id).exec();
    if (!reservation) {
      throw new NotFoundException(`Reservation with ID ${id} not found`);
    }
    return reservation;
  }

  async update(
    id: string,
    updateReservationDto: UpdateReservationDto,
  ): Promise<reservationDocument> {
    const updatedReservation = await this.reservationModel
      .findByIdAndUpdate(id, updateReservationDto, { new: true })
      .exec();
    if (!updatedReservation) {
      throw new NotFoundException(`Reservation with ID ${id} not found`);
    }
    return updatedReservation;
  }

  async findUserHistory(userId: string) {
    return await this.reservationModel
      .find({ userId })
      .sort({ createdAt: -1 })
      .exec();
  }

  async remove(id: string): Promise<reservationDocument> {
    const deletedReservation = await this.reservationModel
      .findByIdAndDelete(id)
      .exec();
    if (!deletedReservation) {
      throw new NotFoundException(`Reservation with ID ${id} not found`);
    }
    return deletedReservation;
  }
}
