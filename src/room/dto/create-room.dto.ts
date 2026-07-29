import {
  IsString,
  IsNotEmpty,
  IsNumber,
  Min,
  IsEnum,
  IsOptional,
} from 'class-validator';
import { Type } from '../enum/types.enum';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';

export class CreateRoomDto {
  @IsString()
  @IsNotEmpty()
  hotelId: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(Type)
  @IsNotEmpty()
  type: Type;

  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  adultCapacity: number;

  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  childcapacity: number;

  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  pricePerNight: number;
}
