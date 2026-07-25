import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Types } from 'mongoose';
import { PromotionService } from '../services/promotion.service';
import { CreatePromotionDto } from '../dtos/create-promotion.dto';
import { UpdatePromotionDto } from '../dtos/update-promotion.dto';
import { PromotionResponseDto } from '../dtos/promotion-response.dto';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../user/enum/user.role';

@ApiTags('promotions')
@Controller('promotions')
export class PromotionController {
  constructor(private readonly promotionService: PromotionService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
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
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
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
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async remove(
    @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
  ): Promise<PromotionResponseDto> {
    const promotion = await this.promotionService.remove(id.toString());
    return new PromotionResponseDto(promotion);
  }
}
