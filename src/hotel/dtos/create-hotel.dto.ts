import {
  IsString,
  IsNotEmpty,
  ValidateNested,
  IsOptional,
  IsArray,
  IsMongoId,
} from 'class-validator';
import { Type } from 'class-transformer';
import { LocationPointDto } from './location.dto';

export class CreateHotelDto {
  @IsString()
  @IsNotEmpty()
  readonly name: string;

  @IsString()
  @IsNotEmpty()
  readonly description: string;

  @IsString()
  @IsNotEmpty()
  readonly zipCode: string;

  @IsString()
  @IsNotEmpty()
  readonly city: string;

  @IsString()
  @IsNotEmpty()
  readonly state: string;

  @IsString()
  @IsNotEmpty()
  readonly country: string;

  @IsNotEmpty()
  @ValidateNested()
  @Type(() => LocationPointDto)
  readonly location: LocationPointDto;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  readonly amenities?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  readonly images?: string[];

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  readonly promotions?: string[];
}
