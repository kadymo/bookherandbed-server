import { Type } from '../enum/types.enum';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';

export class CreateRoomDto {
  @IsString()
  hotelId: string;
  @IsString()
  name: string;
  @IsString()
  description: string;

  @IsEnum(Type)
  type: Type;
  @IsNotEmpty()
  adultCapacity: number;
  @IsNotEmpty()
  childcapacity: number;
  @IsNotEmpty()
  pricePerNight: number;
}
