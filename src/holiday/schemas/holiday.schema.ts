import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type HolidayDocument = HydratedDocument<Holiday>;

@Schema({ timestamps: true, collection: 'holidays' })
export class Holiday {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, type: Date })
  startDate: Date;

  @Prop({ required: true, type: Date })
  endDate: Date;

  @Prop({ required: true, default: false })
  isGlobal: boolean;

  @Prop({ required: false, trim: true })
  country?: string;
}

export const HolidaySchema = SchemaFactory.createForClass(Holiday);
