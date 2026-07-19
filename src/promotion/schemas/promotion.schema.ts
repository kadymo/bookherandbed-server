import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { PromotionType } from '../enum/promotion-type.enum';

export type PromotionDocument = HydratedDocument<Promotion> & {
  createdAt: Date;
  updatedAt: Date;
};

@Schema({
  timestamps: true,
  collection: 'promotions',
})
export class Promotion {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, trim: true })
  description: string;

  @Prop({ type: String, enum: PromotionType, required: true })
  type: PromotionType;

  @Prop({ required: true, min: 0 })
  discountValue: number;

  @Prop({ required: true, default: true })
  isActive: boolean;

  @Prop({ required: true, type: Date })
  startDate: Date;

  @Prop({ required: true, type: Date })
  endDate: Date;
}

export const PromotionSchema = SchemaFactory.createForClass(Promotion);
