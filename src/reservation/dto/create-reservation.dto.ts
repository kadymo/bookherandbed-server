import {
  IsString,
  IsNotEmpty,
  IsArray,
  IsEnum,
  IsNumber,
  Min,
  IsOptional,
  IsDateString,
  IsMongoId,
} from 'class-validator';
import { Status } from '../enum/status.enum';

export class CreateReservationDto {
  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsString()
  @IsNotEmpty()
  hotelId: string;

  @IsArray()
  @IsString({ each: true })
  roomIds: string[];

  @IsDateString()
  @IsNotEmpty()
  startDate: string;

  @IsDateString()
  @IsNotEmpty()
  endDate: string;

  @IsOptional()
  @IsEnum(Status)
  status?: Status;

  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  baseCost: number;

  @IsOptional()
  @IsString()
  adultCount?: string;

  @IsOptional()
  @IsString()
  childCount?: string;

  @IsOptional()
  @IsNumber()
  childrenUnder5Count?: number;

  @IsOptional()
  @IsMongoId()
  promotionId?: string;
}
