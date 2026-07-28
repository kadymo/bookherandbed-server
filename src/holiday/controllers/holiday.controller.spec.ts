/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { HolidayController } from './holiday.controller';
import { HolidayService } from '../services/holiday.service';
import { CreateHolidayDto } from '../dtos/create-holiday.dto';
import { HolidayDocument } from '../schemas/holiday.schema';

describe('HolidayController', () => {
  let controller: HolidayController;
  let service: HolidayService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HolidayController],
      providers: [
        {
          provide: HolidayService,
          useValue: {
            create: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<HolidayController>(HolidayController);
    service = module.get(HolidayService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a global holiday and return it', async () => {
      const createDto: CreateHolidayDto = {
        name: 'Natal',
        startDate: '2026-12-25',
        endDate: '2026-12-26',
        isGlobal: true,
      };
      const mockHoliday: Partial<HolidayDocument> = {
        _id: 'holiday-id' as unknown as string,
        ...createDto,
        startDate: new Date(createDto.startDate),
        endDate: new Date(createDto.endDate),
      };
      (service.create as jest.Mock).mockResolvedValue(mockHoliday as HolidayDocument);

      const result = await controller.create(createDto);
      expect(result).toEqual(mockHoliday);
      expect(service.create).toHaveBeenCalledTimes(1);
      expect((service.create as jest.Mock).mock.calls[0][0]).toEqual(createDto);
    });

    it('should create a local holiday with country', async () => {
      const createDto: CreateHolidayDto = {
        name: 'Independência',
        startDate: '2026-08-06',
        endDate: '2026-08-06',
        isGlobal: false,
        country: 'Bolivia',
      };
      const mockHoliday: Partial<HolidayDocument> = {
        _id: 'holiday-id' as unknown as string,
        ...createDto,
        startDate: new Date(createDto.startDate),
        endDate: new Date(createDto.endDate),
      };
      (service.create as jest.Mock).mockResolvedValue(mockHoliday as HolidayDocument);

      const result = await controller.create(createDto);
      expect(result).toEqual(mockHoliday);
      expect(service.create).toHaveBeenCalledTimes(1);
      expect((service.create as jest.Mock).mock.calls[0][0]).toEqual(createDto);
    });
  });
});