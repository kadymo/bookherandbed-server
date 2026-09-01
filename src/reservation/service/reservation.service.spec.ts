import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException } from '@nestjs/common';
import { ReservationService } from './reservation.service';
import { Reservation } from '../schema/reservation.schema';
import { Promotion } from '../../promotion/schemas/promotion.schema';
import { Hotel } from '../../hotel/schemas/hotel.schema';
import { HolidayService } from '../../holiday/services/holiday.service';
import { PromotionType } from '../../promotion/enum/promotion-type.enum';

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
    findOne: jest.fn().mockReturnThis(),
    exec: jest.fn(),
  };

  const mockHotelModel = {
    findById: jest.fn().mockReturnThis(),
    exec: jest.fn().mockResolvedValue({ country: 'Brazil' }),
  };

  const mockHolidayService = {
    findForHotel: jest.fn().mockResolvedValue([]),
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
        {
          provide: getModelToken(Hotel.name),
          useValue: mockHotelModel,
        },
        {
          provide: HolidayService,
          useValue: mockHolidayService,
        },
      ],
    }).compile();

    service = module.get<ReservationService>(ReservationService);
    reservationModel = module.get(getModelToken(Reservation.name));
    promotionModel = module.get(getModelToken(Promotion.name));

    jest.clearAllMocks();
    mockReservationModel.find.mockReturnValue({
      exec: jest.fn().mockResolvedValue([]),
    });
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a reservation without any promotion', async () => {
      const createDto = {
        userId: 'user-1',
        hotelId: 'hotel-1',
        roomIds: ['room-1'],
        startDate: '2026-10-01',
        endDate: '2026-10-05',
        baseCost: 500,
        adultCount: '2',
        childrenUnder5Count: 0,
      };

      // Mock para não encontrar feriado
      mockHolidayService.findForHotel.mockResolvedValue([]);
      // Mock para nenhuma promoção (findOne retorna null)
      promotionModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      const result = await service.create(createDto);
      expect(result).toMatchObject({
        userId: 'user-1',
        baseCost: 500,
        discountAmount: 0,
        totalCost: 500,
        appliedPromotion: null,
      });
    });

    it('should apply CHILDREN_UNDER_5 promotion when childrenUnder5Count > 0', async () => {
      const promo = {
        _id: 'promo-child',
        name: 'Crianças menores de 5',
        type: 'CHILDREN_UNDER_5',
        discountValue: 2,
      };
      promotionModel.findOne
        .mockReturnValueOnce({ exec: jest.fn().mockResolvedValue(promo) }) // CHILDREN_UNDER_5
        .mockReturnValueOnce({ exec: jest.fn().mockResolvedValue(null) }) // LARGE_GROUP
        .mockReturnValueOnce({ exec: jest.fn().mockResolvedValue(null) }); // HOLIDAY

      mockHolidayService.findForHotel.mockResolvedValue([]);

      const createDto = {
        userId: 'user-1',
        hotelId: 'hotel-1',
        roomIds: ['room-1'],
        startDate: '2026-10-01',
        endDate: '2026-10-05',
        baseCost: 500,
        adultCount: '2',
        childrenUnder5Count: 1,
      };

      const result = await service.create(createDto);
      expect(result.discountAmount).toBe(10); // 2% de 500
      expect(result.totalCost).toBe(490);
      expect(result.appliedPromotion).toMatchObject({
        name: 'Crianças menores de 5',
        discountValue: 2,
      });
    });

    it('should apply LARGE_GROUP promotion when adultCount >= 8', async () => {
      const promo = {
        _id: 'promo-group',
        name: 'Grupo grande',
        type: 'LARGE_GROUP',
        discountValue: 5,
      };
      promotionModel.findOne.mockReset();
      promotionModel.findOne.mockImplementation(({ type }) => {
        if (type === PromotionType.CHILDREN_UNDER_5) {
          return { exec: jest.fn().mockResolvedValue(null) };
        } else if (type === PromotionType.LARGE_GROUP) {
          return { exec: jest.fn().mockResolvedValue(promo) };
        } else if (type === PromotionType.HOLIDAY) {
          return { exec: jest.fn().mockResolvedValue(null) };
        }
        return { exec: jest.fn().mockResolvedValue(null) };
      });

      mockHolidayService.findForHotel.mockResolvedValue([]);

      const createDto = {
        userId: 'user-1',
        hotelId: 'hotel-1',
        roomIds: ['room-1'],
        startDate: '2026-10-01',
        endDate: '2026-10-05',
        baseCost: 1000,
        adultCount: '8',
        childrenUnder5Count: 0,
      };

      const result = await service.create(createDto);
      expect(result.discountAmount).toBe(50); // 5% de 1000
      expect(result.totalCost).toBe(950);
      expect(result.appliedPromotion).toMatchObject({
        name: 'Grupo grande',
        discountValue: 5,
      });
    });

    it('should apply HOLIDAY promotion when holiday is active', async () => {
      const promo = {
        _id: 'promo-holiday',
        name: 'Feriado',
        type: 'HOLIDAY',
        discountValue: 10,
      };
      promotionModel.findOne.mockReset();
      promotionModel.findOne.mockImplementation(({ type }) => {
        if (type === PromotionType.CHILDREN_UNDER_5) {
          return { exec: jest.fn().mockResolvedValue(null) };
        } else if (type === PromotionType.LARGE_GROUP) {
          return { exec: jest.fn().mockResolvedValue(null) };
        } else if (type === PromotionType.HOLIDAY) {
          return { exec: jest.fn().mockResolvedValue(promo) };
        }
        return { exec: jest.fn().mockResolvedValue(null) };
      });

      mockHolidayService.findForHotel.mockResolvedValue([
        { _id: 'holiday-1', name: 'Natal' },
      ]);

      const createDto = {
        userId: 'user-1',
        hotelId: 'hotel-1',
        roomIds: ['room-1'],
        startDate: '2026-12-25',
        endDate: '2026-12-26',
        baseCost: 200,
        adultCount: '2',
        childrenUnder5Count: 0,
      };

      const result = await service.create(createDto);
      expect(result.discountAmount).toBe(20); // 10% de 200
      expect(result.totalCost).toBe(180);
      expect(result.appliedPromotion).toMatchObject({
        name: 'Feriado',
        discountValue: 10,
      });
    });

    it('should choose the highest discount when multiple promotions apply', async () => {
      const promoChild = {
        _id: 'p1',
        name: 'Crianças',
        type: 'CHILDREN_UNDER_5',
        discountValue: 2,
      };
      const promoGroup = {
        _id: 'p2',
        name: 'Grupo',
        type: 'LARGE_GROUP',
        discountValue: 5,
      };
      const promoHoliday = {
        _id: 'p3',
        name: 'Feriado',
        type: 'HOLIDAY',
        discountValue: 10,
      };

      promotionModel.findOne.mockImplementation(({ type }) => {
        if (type === PromotionType.CHILDREN_UNDER_5) {
          return { exec: jest.fn().mockResolvedValue(promoChild) };
        } else if (type === PromotionType.LARGE_GROUP) {
          return { exec: jest.fn().mockResolvedValue(promoGroup) };
        } else if (type === PromotionType.HOLIDAY) {
          return { exec: jest.fn().mockResolvedValue(promoHoliday) };
        }
        return { exec: jest.fn().mockResolvedValue(null) };
      });

      mockHolidayService.findForHotel.mockResolvedValue([
        { _id: 'h1', name: 'Feriado' },
      ]);

      const createDto = {
        userId: 'user-1',
        hotelId: 'hotel-1',
        roomIds: ['room-1'],
        startDate: '2026-12-25',
        endDate: '2026-12-26',
        baseCost: 1000,
        adultCount: '10',
        childrenUnder5Count: 2,
      };

      const result = await service.create(createDto);
      // Deve escolher HOLIDAY com 10% de desconto
      expect(result.appliedPromotion).toBeDefined();
      expect(result.discountAmount).toBe(100);
      expect(result.totalCost).toBe(900);
      expect(result.appliedPromotion!.type).toBe('HOLIDAY');
      expect(result.appliedPromotion!.discountValue).toBe(10);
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
