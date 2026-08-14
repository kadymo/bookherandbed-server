import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsArray,
  Min,
} from 'class-validator';
import { Type } from '../enum/types.enum';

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

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];
}
