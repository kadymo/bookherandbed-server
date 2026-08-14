import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Type } from '../enum/types.enum';
import { HydratedDocument } from 'mongoose';

export type RoomDocument = HydratedDocument<Room>;

@Schema({
  timestamps: true,
  collection: 'room',
})
export class Room {
  @Prop({
    required: true,
  })
  hotelId: string;

  @Prop({ required: true })
  name: string;

  @Prop()
  description: string;

  @Prop({
    type: String,
    enum: Type,
    default: Type.SIMPLE_1_BED,
  })
  type: Type = Type.SIMPLE_1_BED;

  @Prop()
  adultCapacity: number;

  @Prop()
  childcapacity: number;

  @Prop()
  pricePerNight: number;

  @Prop({ type: [String], default: [] })
  amenities: string[];

  @Prop({ type: [String], default: [] })
  images: string[];
}

export const RoomSchema = SchemaFactory.createForClass(Room);
