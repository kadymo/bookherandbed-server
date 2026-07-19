import { CreateRoomDto } from './create-room.dto';
import { OmitType } from '@nestjs/mapped-types';

export class UpdateRoomDto extends OmitType(CreateRoomDto, ['hotelId']) {}
