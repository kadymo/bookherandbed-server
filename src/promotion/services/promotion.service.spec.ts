import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException } from '@nestjs/common';
import { PromotionService } from './promotion.service';
import { Promotion } from '../schemas/promotion.schema';
import { PromotionType } from '../enum/promotion-type.enum';

describe('PromotionService', () => {
  let service: PromotionService;
  let model: Record<string, jest.Mock> & jest.Mock;

  const mockPromotionModel = Object.assign(
    jest.fn().mockImplementation((dto: Record<string, unknown>) => ({
      ...dto,
      save: jest.fn().mockResolvedValue({ _id: 'id', ...dto }),
    })),
    {
      find: jest.fn(),
      findById: jest.fn(),
      findByIdAndUpdate: jest.fn(),
      findByIdAndDelete: jest.fn(),
    },
  );

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PromotionService,
        {
          provide: getModelToken(Promotion.name),
          useValue: mockPromotionModel,
        },
      ],
    }).compile();

    service = module.get<PromotionService>(PromotionService);
    model = module.get<Record<string, jest.Mock> & jest.Mock>(
      getModelToken(Promotion.name),
    );

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create and return a new promotion', async () => {
      const createDto = {
        name: 'Desconto Familiar',
        description: 'Desconto para famílias numerosas',
        type: PromotionType.LARGE_FAMILY,
        discountValue: 15,
        isActive: true,
        startDate: '2026-07-01T00:00:00.000Z',
        endDate: '2026-07-31T23:59:59.000Z',
      };

      const result = await service.create(createDto);
      expect(result).toEqual({ _id: 'id', ...createDto });
      expect(model).toHaveBeenCalledWith(createDto);
    });
  });

  describe('findAll', () => {
    it('should return an array of promotions', async () => {
      const mockPromotions = [
        { _id: '1', name: 'Promo 1' },
        { _id: '2', name: 'Promo 2' },
      ];
      model.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockPromotions),
      });

      const result = await service.findAll();
      expect(result).toEqual(mockPromotions);
      expect(model.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a promotion if found', async () => {
      const mockPromotion = { _id: 'id', name: 'Promo Test' };
      model.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockPromotion),
      });

      const result = await service.findOne('id');
      expect(result).toEqual(mockPromotion);
      expect(model.findById).toHaveBeenCalledWith('id');
    });

    it('should throw NotFoundException if promotion is not found', async () => {
      model.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.findOne('id')).rejects.toThrow(NotFoundException);
      expect(model.findById).toHaveBeenCalledWith('id');
    });
  });

  describe('update', () => {
    it('should update and return a promotion if found', async () => {
      const updateDto = { name: 'Updated Promo' };
      const mockPromotion = { _id: 'id', name: 'Updated Promo' };
      model.findByIdAndUpdate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockPromotion),
      });

      const result = await service.update('id', updateDto);
      expect(result).toEqual(mockPromotion);
      expect(model.findByIdAndUpdate).toHaveBeenCalledWith('id', updateDto, {
        new: true,
      });
    });

    it('should throw NotFoundException if promotion is not found on update', async () => {
      model.findByIdAndUpdate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.update('id', { name: 'New Name' })).rejects.toThrow(
        NotFoundException,
      );
      expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
        'id',
        { name: 'New Name' },
        { new: true },
      );
    });
  });

  describe('remove', () => {
    it('should remove and return the deleted promotion if found', async () => {
      const mockPromotion = { _id: 'id', name: 'Deleted Promo' };
      model.findByIdAndDelete.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockPromotion),
      });

      const result = await service.remove('id');
      expect(result).toEqual(mockPromotion);
      expect(model.findByIdAndDelete).toHaveBeenCalledWith('id');
    });

    it('should throw NotFoundException if promotion is not found on remove', async () => {
      model.findByIdAndDelete.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.remove('id')).rejects.toThrow(NotFoundException);
      expect(model.findByIdAndDelete).toHaveBeenCalledWith('id');
    });
  });
});
