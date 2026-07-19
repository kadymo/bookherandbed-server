import { CreateReservationDto } from './create-reservation.dto';
import { OmitType } from '@nestjs/mapped-types';

export class UpdateReservationDto extends OmitType(CreateReservationDto, [
  'userId',
  'hotelId',
]) {}
