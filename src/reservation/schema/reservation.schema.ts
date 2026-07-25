import { HydratedDocument } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Status } from '../enum/status.enum';

export type reservationDocument = HydratedDocument<Reservation>;

@Schema({
  timestamps: true,
  collection: 'reservation',
})
export class Reservation {
  userId: string;
  hotelId: string;
  roomIds: string[];
  startDate: string;
  endDate: string;
  @Prop({ type: String, enum: Status, default: Status.FREE })
  status: Status;
  totalCost: number;
  adultCount: string;
  childCount: string;
  appliedPromotions: string[];
}

export const ReservationSchema = SchemaFactory.createForClass(Reservation);
