import { HotelDocument, LocationPoint } from '../schemas/hotel.schema';

export class HotelResponseDto {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly zipCode: string;
  readonly city: string;
  readonly state: string;
  readonly country: string;
  readonly location: LocationPoint;

  constructor(entity: HotelDocument) {
    this.id = entity._id.toString();
    this.name = entity.name;
    this.description = entity.description;
    this.zipCode = entity.zipCode;
    this.city = entity.city;
    this.state = entity.state;
    this.country = entity.country;
    this.location = entity.location;
  }
}
