import { HotelDocument, LocationPoint } from '../schemas/hotel.schema';
import { PromotionResponseDto } from '../../promotion/dtos/promotion-response.dto';
import { PromotionDocument } from '../../promotion/schemas/promotion.schema';
import { HolidayDocument } from 'src/holiday/schemas/holiday.schema';

export class HotelResponseDto {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly zipCode: string;
  readonly city: string;
  readonly state: string;
  readonly country: string;
  readonly location: LocationPoint;
  readonly amenities: string[];
  readonly images: string[];
  readonly activePromotions: PromotionResponseDto[];
  readonly activeHolidays: {
    id: string;
    name: string;
    startDate: Date;
    endDate: Date;
  }[];

  constructor(entity: HotelDocument, holidays: HolidayDocument[] = []) {
    this.id = entity._id.toString();
    this.name = entity.name;
    this.description = entity.description;
    this.zipCode = entity.zipCode;
    this.city = entity.city;
    this.state = entity.state;
    this.country = entity.country;
    this.location = entity.location;
    this.amenities = entity.amenities || [];
    this.images = entity.images || [];

    const now = new Date();
    const promotions = (entity.promotions ||
      []) as unknown as PromotionDocument[];
    this.activePromotions = promotions
      .filter((promo) => {
        if (!promo || typeof promo !== 'object') {
          return false;
        }
        const start = new Date(promo.startDate);
        const end = new Date(promo.endDate);
        return promo.isActive && now >= start && now <= end;
      })
      .map((promo) => new PromotionResponseDto(promo));

    this.activeHolidays = holidays
      .filter((h) => now >= h.startDate && now <= h.endDate)
      .map((h) => ({
        id: h._id.toString(),
        name: h.name,
        startDate: h.startDate,
        endDate: h.endDate,
      }));
  }
}
