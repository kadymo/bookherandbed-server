import { Test, TestingModule } from '@nestjs/testing';
import { HolidayController } from './holiday.controller';
import { HolidayService } from '../services/holiday.service';

describe('HolidayController', () => {
  let controller: HolidayController;

  const mockHolidayService = {
    create: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HolidayController],
      providers: [
        {
          provide: HolidayService,
          useValue: mockHolidayService,
        },
      ],
    }).compile();

    controller = module.get<HolidayController>(HolidayController);
    service = module.get(HolidayService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
