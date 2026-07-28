import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateReservationDto } from '../dto/create-reservation.dto';
import { UpdateReservationDto } from '../dto/update-reservation.dto';
import { InjectModel } from '@nestjs/mongoose';
import {
  AppliedPromotionSnapshot,
  Reservation,
  reservationDocument,
} from '../schema/reservation.schema';
import {
  Promotion,
  PromotionDocument,
} from '../../promotion/schemas/promotion.schema';
import { Model } from 'mongoose';
import { Status } from '../enum/status.enum';

@Injectable()
export class ReservationService {
  constructor(
    @InjectModel(Reservation.name)
    private readonly reservationModel: Model<reservationDocument>,
    @InjectModel(Promotion.name)
    private readonly promotionModel: Model<PromotionDocument>,
  ) {}

  async create(
    createReservationDto: CreateReservationDto,
  ): Promise<reservationDocument> {
    const { promotionId, baseCost, ...rest } = createReservationDto;

    let discountAmount = 0;
    let appliedPromotion: AppliedPromotionSnapshot | null = null;

    if (promotionId) {
      const promotion = await this.promotionModel.findById(promotionId).exec();
      if (!promotion) {
        throw new NotFoundException(
          `Promotion with ID ${promotionId} not found`,
        );
      }

      const now = new Date();
      const startDate = new Date(promotion.startDate);
      const endDate = new Date(promotion.endDate);

      if (!promotion.isActive || now < startDate || now > endDate) {
        throw new BadRequestException(
          `Promotion with ID ${promotionId} is not active`,
        );
      }

      discountAmount = Number(
        ((baseCost * promotion.discountValue) / 100).toFixed(2),
      );

      appliedPromotion = {
        promotionId: promotion._id.toString(),
        name: promotion.name,
        type: promotion.type,
        discountValue: promotion.discountValue,
      };
    }

    const totalCost = Math.max(
      0,
      Number((baseCost - discountAmount).toFixed(2)),
    );

    const createdReservation = new this.reservationModel({
      ...rest,
      baseCost,
      discountAmount,
      totalCost,
      appliedPromotion,
    });

    return await createdReservation.save();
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

  async cancelReservation(reservationId: string, userId: string) {
    const reservation = await this.findReservationByIdAndUser(
      reservationId,
      userId,
    );

    this.validateReservationNotCancelled(reservation);
    this.validateCancellationDeadline(reservation);

    reservation.status = Status.CANCELLED;

    return reservation.save();
  }

  private async findReservationByIdAndUser(
    reservationId: string,
    userId: string,
  ): Promise<reservationDocument> {
    const reservation = await this.reservationModel.findOne({
      _id: reservationId,
      userId,
    });

    if (!reservation) {
      throw new NotFoundException(
        "Reservation not found or doesn't belong to you.",
      );
    }

    return reservation;
  }

  private validateReservationNotCancelled(
    reservation: reservationDocument,
  ): void {
    if (reservation.status === Status.CANCELLED) {
      throw new BadRequestException(
        'This reservation has already been cancelled.',
      );
    }
  }

  private validateCancellationDeadline(reservation: reservationDocument): void {
    const now = new Date();
    const startDate = new Date(reservation.startDate);

    const diffInDays =
      (startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);

    if (diffInDays <= 3) {
      throw new BadRequestException(
        'The cancellation period has expired. Reservations can only be cancelled more than 3 days before the start date.',
      );
    }
  }
}
