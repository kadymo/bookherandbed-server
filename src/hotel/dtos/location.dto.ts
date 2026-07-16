import { IsEnum, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';
import { IsLngLat } from '../../common/validators/is-lng-lat.decorator';

export class LocationPointDto {
  @IsNotEmpty()
  @IsEnum(['Point'])
  type: 'Point';

  @Type(() => Number)
  @IsLngLat()
  coordinates: number[];
}
