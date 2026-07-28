import { HydratedDocument } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Status } from '../enum/status.enum';

export type reservationDocument = HydratedDocument<Reservation>;

@Schema({ _id: false })
export class AppliedPromotionSnapshot {
  @Prop({ required: true })
  promotionId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  type: string;

  @Prop({ required: true })
  discountValue: number;
}

export const AppliedPromotionSnapshotSchema = SchemaFactory.createForClass(
  AppliedPromotionSnapshot,
);

@Schema({
  timestamps: true,
  collection: 'reservation',
})
export class Reservation {
  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  hotelId: string;

  @Prop({ required: true, type: [String] })
  roomIds: string[];

  @Prop({ required: true })
  startDate: string;

  @Prop({ required: true })
  endDate: string;

  @Prop({ type: String, enum: Status, default: Status.FREE })
  status: Status;

  @Prop({ required: true })
  baseCost: number;

  @Prop({ required: true, default: 0 })
  discountAmount: number;

  @Prop({ required: true })
  totalCost: number;

  @Prop({ required: false })
  adultCount: string;

  @Prop({ required: false })
  childCount: string;

  @Prop({
    type: AppliedPromotionSnapshotSchema,
    required: false,
    default: null,
  })
  appliedPromotion?: AppliedPromotionSnapshot;
}

export const ReservationSchema = SchemaFactory.createForClass(Reservation);
