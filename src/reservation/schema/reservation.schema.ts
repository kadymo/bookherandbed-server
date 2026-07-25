import { HydratedDocument } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Status } from '../enum/status.enum';

export type reservationDocument = HydratedDocument<Reservation>;

@Schema({
  timestamps: true,
  collection: 'reservation',
})
export class Reservation {
  @Prop()
  userId: string;
  @Prop()
  hotelId: string;
  @Prop()
  roomIds: string[];
  @Prop()
  startDate: string;
  @Prop()
  endDate: string;
  @Prop({ type: String, enum: Status, default: Status.FREE })
  status: Status;
  @Prop()
  totalCost: number;
  @Prop()
  adultCount: string;
  @Prop()
  childCount: string;
  @Prop()
  appliedPromotions: string[];
}

export const ReservationSchema = SchemaFactory.createForClass(Reservation);
