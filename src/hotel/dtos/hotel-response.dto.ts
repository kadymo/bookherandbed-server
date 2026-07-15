import { HotelDocument } from '../schemas/hotel.schema';

export class HotelResponseDto {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly city: string;
  readonly state: string;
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
