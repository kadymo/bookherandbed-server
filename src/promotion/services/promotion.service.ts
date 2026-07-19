import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Promotion, PromotionDocument } from '../schemas/promotion.schema';
import { CreatePromotionDto } from '../dtos/create-promotion.dto';
import { UpdatePromotionDto } from '../dtos/update-promotion.dto';

@Injectable()
export class PromotionService {
  constructor(
    @InjectModel(Promotion.name)
    private readonly promotionModel: Model<PromotionDocument>,
  ) {}

  async create(
    createPromotionDto: CreatePromotionDto,
  ): Promise<PromotionDocument> {
    const createdPromotion = new this.promotionModel(createPromotionDto);
    return createdPromotion.save();
  }

  async findAll(): Promise<PromotionDocument[]> {
    return this.promotionModel.find().exec();
  }

  async findOne(id: string): Promise<PromotionDocument> {
    const promotion = await this.promotionModel.findById(id).exec();
    if (!promotion) {
      throw new NotFoundException(`Promotion with ID ${id} not found`);
    }
    return promotion;
  }

  async update(
    id: string,
    updatePromotionDto: UpdatePromotionDto,
  ): Promise<PromotionDocument> {
    const updatedPromotion = await this.promotionModel
      .findByIdAndUpdate(id, updatePromotionDto, { new: true })
      .exec();
    if (!updatedPromotion) {
      throw new NotFoundException(`Promotion with ID ${id} not found`);
    }
    return updatedPromotion;
  }

  async remove(id: string): Promise<PromotionDocument> {
    const deletedPromotion = await this.promotionModel
      .findByIdAndDelete(id)
      .exec();
    if (!deletedPromotion) {
      throw new NotFoundException(`Promotion with ID ${id} not found`);
    }
    return deletedPromotion;
  }
}
