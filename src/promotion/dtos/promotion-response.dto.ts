import { PromotionDocument } from '../schemas/promotion.schema';

export class PromotionResponseDto {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly type: string;
  readonly discountValue: number;
  readonly isActive: boolean;
  readonly startDate: Date;
  readonly endDate: Date;
  readonly createdAt?: Date;
  readonly updatedAt?: Date;

  constructor(entity: PromotionDocument) {
    this.id = entity._id.toString();
    this.name = entity.name;
    this.description = entity.description;
    this.type = entity.type;
    this.discountValue = entity.discountValue;
    this.isActive = entity.isActive;
    this.startDate = entity.startDate;
    this.endDate = entity.endDate;
    this.createdAt = entity.createdAt as Date;
    this.updatedAt = entity.updatedAt as Date;
  }
}
