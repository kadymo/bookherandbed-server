import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException } from '@nestjs/common';
import { HotelService } from './hotel.service';
import { Hotel } from '../schemas/hotel.schema';
import { HolidayService } from '../../holiday/services/holiday.service';

describe('HotelService', () => {
  let service: HotelService;
  let holidayService: jest.Mocked<HolidayService>;
  let model: Record<string, jest.Mock> & jest.Mock;

  const mockHotelModel = Object.assign(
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

  const mockHolidayService = {
    findForHotel: jest.fn().mockResolvedValue([]),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HotelService,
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

    service = module.get<HotelService>(HotelService);
    model = module.get<Record<string, jest.Mock> & jest.Mock>(
      getModelToken(Hotel.name),
    );
    holidayService = module.get(HolidayService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
  it('should be defined', () => {
    expect(holidayService).toBeDefined();
  });

  describe('create', () => {
    it('should create and return a new hotel', async () => {
      const createDto = {
        name: 'Grand Plaza',
        description: 'Luxury hotel',
        zipCode: '01000-000',
        city: 'São Paulo',
        state: 'SP',
        country: 'Brazil',
        location: {
          type: 'Point' as const,
          coordinates: [-46.6333, -23.5505],
        },
      };

      const result = await service.create(createDto);
      expect(result).toEqual({ _id: 'id', ...createDto });
      expect(model).toHaveBeenCalledWith(createDto);
    });
  });

  describe('findAll', () => {
    it('should return an array of hotels', async () => {
      const mockHotels = [
        { _id: '1', name: 'Hotel 1' },
        { _id: '2', name: 'Hotel 2' },
      ];
      model.find.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(mockHotels),
        }),
      });

      const result = await service.findAll();
      expect(result).toEqual(mockHotels);
      expect(model.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a hotel if found', async () => {
      const mockHotel = { _id: 'id', name: 'Hotel Test' };
      model.findById.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(mockHotel),
        }),
      });

      const result = await service.findOne('id');
      expect(result).toEqual(mockHotel);
      expect(model.findById).toHaveBeenCalledWith('id');
    });

    it('should throw NotFoundException if hotel is not found', async () => {
      model.findById.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(null),
        }),
      });

      await expect(service.findOne('id')).rejects.toThrow(NotFoundException);
      expect(model.findById).toHaveBeenCalledWith('id');
    });
  });

  describe('update', () => {
    it('should update and return a hotel if found', async () => {
      const updateDto = { name: 'Updated Hotel' };
      const mockHotel = { _id: 'id', name: 'Updated Hotel' };
      model.findByIdAndUpdate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockHotel),
      });

      const result = await service.update('id', updateDto);
      expect(result).toEqual(mockHotel);
      expect(model.findByIdAndUpdate).toHaveBeenCalledWith('id', updateDto, {
        new: true,
      });
    });

    it('should throw NotFoundException if hotel is not found on update', async () => {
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
    it('should remove and return the deleted hotel if found', async () => {
      const mockHotel = { _id: 'id', name: 'Deleted Hotel' };
      model.findByIdAndDelete.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockHotel),
      });

      const result = await service.remove('id');
      expect(result).toEqual(mockHotel);
      expect(model.findByIdAndDelete).toHaveBeenCalledWith('id');
    });

    it('should throw NotFoundException if hotel is not found on remove', async () => {
      model.findByIdAndDelete.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.remove('id')).rejects.toThrow(NotFoundException);
      expect(model.findByIdAndDelete).toHaveBeenCalledWith('id');
    });
  });
});
