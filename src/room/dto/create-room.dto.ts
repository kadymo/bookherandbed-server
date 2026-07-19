import { Type } from '../enum/types.enum';

export class CreateRoomDto {
  hotelId: string;
  name: string;
  description: string;
  type: Type;
  adultCapacity: number;
  childcapacity: number;
  pricePerNight: number;
}
