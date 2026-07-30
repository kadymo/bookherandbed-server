import { Test, TestingModule } from '@nestjs/testing';
import { Types } from 'mongoose';
import { HotelController } from './hotel.controller';
import { HotelService } from '../services/hotel.service';
import { HotelResponseDto } from '../dtos/hotel-response.dto';
import { HotelDocument } from '../schemas/hotel.schema';

describe('HotelController', () => {
  let controller: HotelController;
  let service: jest.Mocked<HotelService>;

  const mockHotelService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HotelController],
      providers: [
        {
          provide: HotelService,
          useValue: mockHotelService,
        },
      ],
    }).compile();

    controller = module.get<HotelController>(HotelController);
    service = module.get(HotelService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create and return a HotelResponseDto', async () => {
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
      const mockId = new Types.ObjectId();
      const mockHotelDoc = {
        _id: mockId,
        ...createDto,
      };

      service.create.mockResolvedValue(
        mockHotelDoc as unknown as HotelDocument,
      );

      const result = await controller.create(createDto);
      expect(result).toBeInstanceOf(HotelResponseDto);
      expect(result.id).toBe(mockId.toString());
      expect(result.name).toBe('Grand Plaza');
      expect(mockHotelService.create).toHaveBeenCalledWith(createDto);
    });
  });

  describe('findAll', () => {
    it('should return an array of HotelResponseDto', async () => {
      const mockId1 = new Types.ObjectId();
      const mockId2 = new Types.ObjectId();
      const mockHotels = [
        {
          _id: mockId1,
          name: 'Hotel 1',
          description: 'Desc 1',
          zipCode: '11111-111',
          city: 'City 1',
          state: 'State 1',
          country: 'Country 1',
          location: { type: 'Point', coordinates: [10, 20] },
        },
        {
          _id: mockId2,
          name: 'Hotel 2',
          description: 'Desc 2',
          zipCode: '22222-222',
          city: 'City 2',
          state: 'State 2',
          country: 'Country 2',
          location: { type: 'Point', coordinates: [30, 40] },
        },
      ];

      service.findAll.mockResolvedValue(
        mockHotels as unknown as HotelDocument[],
      );

      const result = await controller.findAll({});
      expect(result).toHaveLength(2);
      expect(result[0]).toBeInstanceOf(HotelResponseDto);
      expect(result[1]).toBeInstanceOf(HotelResponseDto);
      expect(result[0].id).toBe(mockId1.toString());
      expect(result[1].id).toBe(mockId2.toString());
      expect(mockHotelService.findAll).toHaveBeenCalledWith({});
    });
  });

  describe('findOne', () => {
    it('should return a HotelResponseDto', async () => {
      const mockId = new Types.ObjectId();
      const mockHotelDoc = {
        _id: mockId,
        name: 'Grand Plaza',
        description: 'Luxury hotel',
        zipCode: '01000-000',
        city: 'São Paulo',
        state: 'SP',
        country: 'Brazil',
        location: { type: 'Point', coordinates: [-46.6333, -23.5505] },
      };

      service.findOne.mockResolvedValue(
        mockHotelDoc as unknown as HotelDocument,
      );

      const result = await controller.findOne(mockId);
      expect(result).toBeInstanceOf(HotelResponseDto);
      expect(result.id).toBe(mockId.toString());
      expect(result.name).toBe('Grand Plaza');
      expect(mockHotelService.findOne).toHaveBeenCalledWith(mockId.toString());
    });
  });

  describe('update', () => {
    it('should update and return a HotelResponseDto', async () => {
      const mockId = new Types.ObjectId();
      const updateDto = { name: 'Updated Name' };
      const mockHotelDoc = {
        _id: mockId,
        name: 'Updated Name',
        description: 'Luxury hotel',
        zipCode: '01000-000',
        city: 'São Paulo',
        state: 'SP',
        country: 'Brazil',
        location: { type: 'Point', coordinates: [-46.6333, -23.5505] },
      };

      service.update.mockResolvedValue(
        mockHotelDoc as unknown as HotelDocument,
      );

      const result = await controller.update(mockId, updateDto);
      expect(result).toBeInstanceOf(HotelResponseDto);
      expect(result.id).toBe(mockId.toString());
      expect(result.name).toBe('Updated Name');
      expect(mockHotelService.update).toHaveBeenCalledWith(
        mockId.toString(),
        updateDto,
      );
    });
  });

  describe('remove', () => {
    it('should delete and return a HotelResponseDto', async () => {
      const mockId = new Types.ObjectId();
      const mockHotelDoc = {
        _id: mockId,
        name: 'Deleted Hotel',
        description: 'Luxury hotel',
        zipCode: '01000-000',
        city: 'São Paulo',
        state: 'SP',
        country: 'Brazil',
        location: { type: 'Point', coordinates: [-46.6333, -23.5505] },
      };

      service.remove.mockResolvedValue(
        mockHotelDoc as unknown as HotelDocument,
      );

      const result = await controller.remove(mockId);
      expect(result).toBeInstanceOf(HotelResponseDto);
      expect(result.id).toBe(mockId.toString());
      expect(result.name).toBe('Deleted Hotel');
      expect(mockHotelService.remove).toHaveBeenCalledWith(mockId.toString());
    });
  });
});
