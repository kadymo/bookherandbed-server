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
import { PromotionType } from '../../promotion/enum/promotion-type.enum';
import { Model } from 'mongoose';
import { Hotel, HotelDocument } from 'src/hotel/schemas/hotel.schema';
import { HolidayService } from 'src/holiday/services/holiday.service';
import { Status } from '../enum/status.enum';

@Injectable()
export class ReservationService {
  constructor(
    @InjectModel(Reservation.name)
    private readonly reservationModel: Model<reservationDocument>,
    @InjectModel(Promotion.name)
    private readonly promotionModel: Model<PromotionDocument>,
    private holidayService: HolidayService,
    @InjectModel(Hotel.name) private hotelModel: Model<HotelDocument>,
  ) {}

  async create(
    createReservationDto: CreateReservationDto,
  ): Promise<reservationDocument> {
    const {
      userId,
      hotelId,
      roomIds,
      startDate,
      endDate,
      baseCost,
      adultCount,
      childrenUnder5Count,
      childCount,
      ...rest
    } = createReservationDto as any;

    // Busca hotel
    const hotel = await this.hotelModel.findById(hotelId).exec();
    if (!hotel) throw new NotFoundException(`Hotel ${hotelId} not found`);

    // Verifica se algum dos quartos selecionados já está reservado no período
    const overlappingReservations = await this.reservationModel
      .find({
        roomIds: { $in: roomIds },
        status: { $ne: Status.CANCELLED },
        $and: [
          { startDate: { $lt: endDate } },
          { endDate: { $gt: startDate } },
        ],
      })
      .exec();

    if (overlappingReservations.length > 0) {
      throw new BadRequestException(
        'Um ou mais quartos selecionados já possuem reserva para as datas informadas.',
      );
    }

    //  Verifica feriados
    const holidays = await this.holidayService.findForHotel(
      hotel.country,
      new Date(startDate),
      new Date(endDate),
    );
    const hasHoliday = holidays.length > 0;

    const adultCountNum = Number(adultCount) || 0;
    const childrenUnder5Num = Number(childrenUnder5Count ?? childCount) || 0;

    // Determina promoções aplicáveis
    const applicablePromotions: PromotionDocument[] = [];

    // Children under 5
    if (childrenUnder5Num > 0) {
      const promo = await this.promotionModel
        .findOne({ type: PromotionType.CHILDREN_UNDER_5 })
        .exec();
      if (promo) applicablePromotions.push(promo);
    }

    // Large group (adultCount >= 8)
    if (adultCountNum >= 8) {
      const promo = await this.promotionModel
        .findOne({ type: PromotionType.LARGE_GROUP })
        .exec();
      if (promo) applicablePromotions.push(promo);
    }

    // Holiday
    if (hasHoliday) {
      const promo = await this.promotionModel
        .findOne({ type: PromotionType.HOLIDAY })
        .exec();
      if (promo) applicablePromotions.push(promo);
    }

    //  Escolher o maior desconto
    let bestPromotion: PromotionDocument | null = null;
    if (applicablePromotions.length > 0) {
      bestPromotion = applicablePromotions.reduce((a, b) =>
        a.discountValue > b.discountValue ? a : b,
      );
    }

    let discountAmount = 0;
    let appliedPromotion: AppliedPromotionSnapshot | null = null;

    if (bestPromotion) {
      discountAmount = Number(
        ((baseCost * bestPromotion.discountValue) / 100).toFixed(2),
      );
      appliedPromotion = {
        promotionId: bestPromotion._id.toString(),
        name: bestPromotion.name,
        type: bestPromotion.type,
        discountValue: bestPromotion.discountValue,
      };
    }

    const totalCost = Math.max(
      0,
      Number((baseCost - discountAmount).toFixed(2)),
    );

    const createdReservation = new this.reservationModel({
      userId,
      hotelId,
      roomIds,
      startDate,
      endDate,
      baseCost,
      discountAmount,
      totalCost,
      appliedPromotion,
      adultCount,
      status: (createReservationDto as any).status || Status.BUSY,
      ...rest,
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
