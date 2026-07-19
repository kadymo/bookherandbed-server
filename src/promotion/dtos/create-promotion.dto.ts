import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsNumber,
  Min,
  IsBoolean,
  IsOptional,
  IsDateString,
} from 'class-validator';
import { PromotionType } from '../enum/promotion-type.enum';

export class CreatePromotionDto {
  @IsString()
  @IsNotEmpty()
  readonly name: string;

  @IsString()
  @IsNotEmpty()
  readonly description: string;

  @IsEnum(PromotionType)
  @IsNotEmpty()
  readonly type: PromotionType;

  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  readonly discountValue: number;

  @IsBoolean()
  @IsOptional()
  readonly isActive?: boolean;

  @IsDateString()
  @IsNotEmpty()
  readonly startDate: string;

  @IsDateString()
  @IsNotEmpty()
  readonly endDate: string;
}
