import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { HolidayService } from './holiday.service';
import { Holiday } from '../schemas/holiday.schema';

describe('HolidayService', () => {
  let service: HolidayService;
  let model: Record<string, jest.Mock>;

  const mockHolidayModel = {
    find: jest.fn().mockReturnThis(),
    or: jest.fn().mockReturnThis(),
    and: jest.fn().mockReturnThis(),
    exec: jest.fn(),
    save: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HolidayService,
        {
          provide: getModelToken(Holiday.name),
          useValue: mockHolidayModel,
        },
      ],
    }).compile();

    service = module.get<HolidayService>(HolidayService);
    model = module.get(getModelToken(Holiday.name));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should have model defined', () => {
    expect(model).toBeDefined();
  });
});
