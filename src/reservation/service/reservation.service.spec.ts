import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { ReservationService } from './reservation.service';
import { Reservation } from '../schema/reservation.schema';
import { Promotion } from '../../promotion/schemas/promotion.schema';

describe('ReservationService', () => {
  let service: ReservationService;
  let reservationModel: Record<string, jest.Mock> & jest.Mock;
  let promotionModel: Record<string, jest.Mock>;

  const mockReservationModel = Object.assign(
    jest.fn().mockImplementation((dto: Record<string, unknown>) => ({
      ...dto,
      save: jest.fn().mockResolvedValue({ _id: 'res-id', ...dto }),
    })),
    {
      find: jest.fn(),
      findById: jest.fn(),
      findByIdAndUpdate: jest.fn(),
      findByIdAndDelete: jest.fn(),
    },
  );

  const mockPromotionModel = {
    findById: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReservationService,
        {
          provide: getModelToken(Reservation.name),
          useValue: mockReservationModel,
        },
        {
          provide: getModelToken(Promotion.name),
          useValue: mockPromotionModel,
        },
      ],
    }).compile();

    service = module.get<ReservationService>(ReservationService);
    reservationModel = module.get(getModelToken(Reservation.name));
    promotionModel = module.get(getModelToken(Promotion.name));

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a reservation without promotion', async () => {
      const createDto = {
        userId: 'user-1',
        hotelId: 'hotel-1',
        roomIds: ['room-1'],
        startDate: '2026-10-01',
        endDate: '2026-10-05',
        baseCost: 500,
      };

      const result = await service.create(createDto);
      expect(result).toMatchObject({
        userId: 'user-1',
        baseCost: 500,
        discountAmount: 0,
        totalCost: 500,
        appliedPromotion: null,
      });
    });

    it('should calculate discount and snapshot when active promotion is provided', async () => {
      const activePromotion = {
        _id: 'promo-1',
        name: 'Summer Sale',
        type: 'LARGE_FAMILY',
        discountValue: 10,
        isActive: true,
        startDate: new Date('2025-01-01'),
        endDate: new Date('2030-01-01'),
      };

      promotionModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(activePromotion),
      });

      const createDto = {
        userId: 'user-1',
        hotelId: 'hotel-1',
        roomIds: ['room-1'],
        startDate: '2026-10-01',
        endDate: '2026-10-05',
        baseCost: 500,
        promotionId: 'promo-1',
      };

      const result = await service.create(createDto);
      expect(result).toMatchObject({
        baseCost: 500,
        discountAmount: 50,
        totalCost: 450,
        appliedPromotion: {
          promotionId: 'promo-1',
          name: 'Summer Sale',
          type: 'LARGE_FAMILY',
          discountValue: 10,
        },
      });
    });

    it('should throw BadRequestException if promotion is inactive', async () => {
      const inactivePromotion = {
        _id: 'promo-1',
        name: 'Expired Sale',
        type: 'LARGE_FAMILY',
        discountValue: 10,
        isActive: false,
        startDate: new Date('2025-01-01'),
        endDate: new Date('2030-01-01'),
      };

      promotionModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(inactivePromotion),
      });

      const createDto = {
        userId: 'user-1',
        hotelId: 'hotel-1',
        roomIds: ['room-1'],
        startDate: '2026-10-01',
        endDate: '2026-10-05',
        baseCost: 500,
        promotionId: 'promo-1',
      };

      await expect(service.create(createDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw NotFoundException if promotion does not exist', async () => {
      promotionModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      const createDto = {
        userId: 'user-1',
        hotelId: 'hotel-1',
        roomIds: ['room-1'],
        startDate: '2026-10-01',
        endDate: '2026-10-05',
        baseCost: 500,
        promotionId: 'missing-promo',
      };

      await expect(service.create(createDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findAll', () => {
    it('should return array of reservations', async () => {
      const mockReservations = [{ _id: '1' }, { _id: '2' }];
      reservationModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockReservations),
      });

      const result = await service.findAll();
      expect(result).toEqual(mockReservations);
    });
  });

  describe('findOne', () => {
    it('should return reservation if found', async () => {
      const mockRes = { _id: 'res-id' };
      reservationModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockRes),
      });

      const result = await service.findOne('res-id');
      expect(result).toEqual(mockRes);
    });

    it('should throw NotFoundException if not found', async () => {
      reservationModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.findOne('res-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
