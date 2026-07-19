import { Test, TestingModule } from '@nestjs/testing';
import { Types } from 'mongoose';
import { PromotionController } from './promotion.controller';
import { PromotionService } from '../services/promotion.service';
import { PromotionResponseDto } from '../dtos/promotion-response.dto';
import { PromotionDocument } from '../schemas/promotion.schema';
import { PromotionType } from '../enum/promotion-type.enum';

describe('PromotionController', () => {
  let controller: PromotionController;
  let service: jest.Mocked<PromotionService>;

  const mockPromotionService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PromotionController],
      providers: [
        {
          provide: PromotionService,
          useValue: mockPromotionService,
        },
      ],
    }).compile();

    controller = module.get<PromotionController>(PromotionController);
    service = module.get(PromotionService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create and return a PromotionResponseDto', async () => {
      const createDto = {
        name: 'Desconto Familiar',
        description: 'Desconto para famílias numerosas',
        type: PromotionType.LARGE_FAMILY,
        discountValue: 15,
        isActive: true,
        startDate: '2026-07-01T00:00:00.000Z',
        endDate: '2026-07-31T23:59:59.000Z',
      };
      const mockId = new Types.ObjectId();
      const mockPromotionDoc = {
        _id: mockId,
        ...createDto,
        startDate: new Date(createDto.startDate),
        endDate: new Date(createDto.endDate),
      };

      service.create.mockResolvedValue(
        mockPromotionDoc as unknown as PromotionDocument,
      );

      const result = await controller.create(createDto);
      expect(result).toBeInstanceOf(PromotionResponseDto);
      expect(result.id).toBe(mockId.toString());
      expect(result.name).toBe('Desconto Familiar');
      expect(mockPromotionService.create).toHaveBeenCalledWith(createDto);
    });
  });

  describe('findAll', () => {
    it('should return an array of PromotionResponseDto', async () => {
      const mockId1 = new Types.ObjectId();
      const mockId2 = new Types.ObjectId();
      const mockPromotions = [
        {
          _id: mockId1,
          name: 'Promo 1',
          description: 'Desc 1',
          type: PromotionType.MINIMUM_AGE,
          discountValue: 100,
          isActive: true,
          startDate: new Date(),
          endDate: new Date(),
        },
        {
          _id: mockId2,
          name: 'Promo 2',
          description: 'Desc 2',
          type: PromotionType.LARGE_FAMILY,
          discountValue: 15,
          isActive: true,
          startDate: new Date(),
          endDate: new Date(),
        },
      ];

      service.findAll.mockResolvedValue(
        mockPromotions as unknown as PromotionDocument[],
      );

      const result = await controller.findAll();
      expect(result).toHaveLength(2);
      expect(result[0]).toBeInstanceOf(PromotionResponseDto);
      expect(result[1]).toBeInstanceOf(PromotionResponseDto);
      expect(result[0].id).toBe(mockId1.toString());
      expect(result[1].id).toBe(mockId2.toString());
      expect(mockPromotionService.findAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a PromotionResponseDto', async () => {
      const mockId = new Types.ObjectId();
      const mockPromotionDoc = {
        _id: mockId,
        name: 'Desconto Familiar',
        description: 'Desconto para famílias numerosas',
        type: PromotionType.LARGE_FAMILY,
        discountValue: 15,
        isActive: true,
        startDate: new Date(),
        endDate: new Date(),
      };

      service.findOne.mockResolvedValue(
        mockPromotionDoc as unknown as PromotionDocument,
      );

      const result = await controller.findOne(mockId);
      expect(result).toBeInstanceOf(PromotionResponseDto);
      expect(result.id).toBe(mockId.toString());
      expect(result.name).toBe('Desconto Familiar');
      expect(mockPromotionService.findOne).toHaveBeenCalledWith(
        mockId.toString(),
      );
    });
  });

  describe('update', () => {
    it('should update and return a PromotionResponseDto', async () => {
      const mockId = new Types.ObjectId();
      const updateDto = { name: 'New Promo Name' };
      const mockPromotionDoc = {
        _id: mockId,
        name: 'New Promo Name',
        description: 'Desconto para famílias numerosas',
        type: PromotionType.LARGE_FAMILY,
        discountValue: 15,
        isActive: true,
        startDate: new Date(),
        endDate: new Date(),
      };

      service.update.mockResolvedValue(
        mockPromotionDoc as unknown as PromotionDocument,
      );

      const result = await controller.update(mockId, updateDto);
      expect(result).toBeInstanceOf(PromotionResponseDto);
      expect(result.id).toBe(mockId.toString());
      expect(result.name).toBe('New Promo Name');
      expect(mockPromotionService.update).toHaveBeenCalledWith(
        mockId.toString(),
        updateDto,
      );
    });
  });

  describe('remove', () => {
    it('should remove and return a PromotionResponseDto', async () => {
      const mockId = new Types.ObjectId();
      const mockPromotionDoc = {
        _id: mockId,
        name: 'Deleted Promo',
        description: 'Desconto para famílias numerosas',
        type: PromotionType.LARGE_FAMILY,
        discountValue: 15,
        isActive: true,
        startDate: new Date(),
        endDate: new Date(),
      };

      service.remove.mockResolvedValue(
        mockPromotionDoc as unknown as PromotionDocument,
      );

      const result = await controller.remove(mockId);
      expect(result).toBeInstanceOf(PromotionResponseDto);
      expect(result.id).toBe(mockId.toString());
      expect(result.name).toBe('Deleted Promo');
      expect(mockPromotionService.remove).toHaveBeenCalledWith(
        mockId.toString(),
      );
    });
  });
});
