import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Types } from 'mongoose';
import { PromotionService } from '../services/promotion.service';
import { CreatePromotionDto } from '../dtos/create-promotion.dto';
import { UpdatePromotionDto } from '../dtos/update-promotion.dto';
import { PromotionResponseDto } from '../dtos/promotion-response.dto';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';

@ApiTags('promotions')
@Controller('promotions')
export class PromotionController {
  constructor(private readonly promotionService: PromotionService) {}

  @Post()
  async create(
    @Body() createPromotionDto: CreatePromotionDto,
  ): Promise<PromotionResponseDto> {
    const promotion = await this.promotionService.create(createPromotionDto);
    return new PromotionResponseDto(promotion);
  }

  @Get()
  async findAll(): Promise<PromotionResponseDto[]> {
    const promotions = await this.promotionService.findAll();
    return promotions.map((promotion) => new PromotionResponseDto(promotion));
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
  ): Promise<PromotionResponseDto> {
    const promotion = await this.promotionService.findOne(id.toString());
    return new PromotionResponseDto(promotion);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
    @Body() updatePromotionDto: UpdatePromotionDto,
  ): Promise<PromotionResponseDto> {
    const promotion = await this.promotionService.update(
      id.toString(),
      updatePromotionDto,
    );
    return new PromotionResponseDto(promotion);
  }

  @Delete(':id')
  async remove(
    @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
  ): Promise<PromotionResponseDto> {
    const promotion = await this.promotionService.remove(id.toString());
    return new PromotionResponseDto(promotion);
  }
}
