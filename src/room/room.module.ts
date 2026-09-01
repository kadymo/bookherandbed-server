import { Module } from '@nestjs/common';
import { RoomService } from './service/room.service';
import { RoomController } from './controllers/room.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Room, RoomSchema } from './schema/room.schema';
import {
  Reservation,
  ReservationSchema,
} from '../reservation/schema/reservation.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Room.name, schema: RoomSchema },
      { name: Reservation.name, schema: ReservationSchema },
    ]),
  ],
  controllers: [RoomController],
  providers: [RoomService],
  exports: [MongooseModule, RoomService],
})
export class RoomModule {}
