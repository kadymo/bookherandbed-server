import { ApiProperty } from '@nestjs/swagger';
import { HotelDocument } from '../schemas/hotel.schema';

export class HotelResponseDto {
  @ApiProperty()
  readonly id: string;

  @ApiProperty()
  readonly name: string;

  @ApiProperty()
  readonly description: string;

  @ApiProperty()
  readonly city: string;

  @ApiProperty()
  readonly state: string;

  @ApiProperty()
  readonly country: string;

  constructor(entity: HotelDocument) {
    this.id = entity._id.toString();
    this.name = entity.name;
    this.description = entity.description;
    this.city = entity.city;
    this.state = entity.state;
    this.country = entity.country;
  }
}
