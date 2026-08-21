import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { HotelService } from './hotel.service';
import { Hotel } from '../schemas/hotel.schema';
import { Room } from '../../room/schema/room.schema';
import { Reservation } from '../../reservation/schema/reservation.schema';
import { HolidayService } from '../../holiday/services/holiday.service';

describe('HotelService', () => {
  let service: HotelService;
  let holidayService: jest.Mocked<HolidayService>;
  let model: Record<string, jest.Mock> & jest.Mock;
  let roomModel: Record<string, jest.Mock>;
  let reservationModel: Record<string, jest.Mock>;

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

  const mockRoomModel = {
    find: jest.fn(),
  };

  const mockReservationModel = {
    find: jest.fn(),
  };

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
          provide: getModelToken(Room.name),
          useValue: mockRoomModel,
        },
        {
          provide: getModelToken(Reservation.name),
          useValue: mockReservationModel,
        },
        {
          provide: HolidayService,
          useValue: mockHolidayService,
        },
      ],
    }).compile();

    service = module.get<HotelService>(HotelService);
    model = module.get(getModelToken(Hotel.name));
    roomModel = module.get(getModelToken(Room.name));
    reservationModel = module.get(getModelToken(Reservation.name));
    holidayService = module.get(HolidayService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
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
    it('should return all hotels when no filters are passed', async () => {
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
      expect(model.find).toHaveBeenCalledWith({});
    });

    it('should throw BadRequestException if checkIn is provided without checkOut', async () => {
      await expect(service.findAll({ checkIn: '2026-10-01' })).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should query by name using regex when name parameter is provided', async () => {
      const mockHotels = [{ _id: '1', name: 'Grand Hotel' }];
      model.find.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(mockHotels),
        }),
      });

      const result = await service.findAll({ name: 'Grand' });
      expect(result).toEqual(mockHotels);
      expect(model.find).toHaveBeenCalledWith({
        $or: [
          { name: { $regex: 'Grand', $options: 'i' } },
          { city: { $regex: 'Grand', $options: 'i' } },
          { country: { $regex: 'Grand', $options: 'i' } },
        ],
      });
    });

    it('should filter hotels by price range and combined guest capacity', async () => {
      const mockHotels = [
        { _id: 'hotel-1', name: 'Hotel 1' },
        { _id: 'hotel-2', name: 'Hotel 2' },
      ];
      model.find.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(mockHotels),
        }),
      });

      const mockRooms = [
        {
          _id: 'room-1',
          hotelId: 'hotel-1',
          pricePerNight: 100,
          adultCapacity: 3,
          childcapacity: 3,
        },
        {
          _id: 'room-2',
          hotelId: 'hotel-1',
          pricePerNight: 120,
          adultCapacity: 2,
          childcapacity: 4,
        },
        {
          _id: 'room-3',
          hotelId: 'hotel-2',
          pricePerNight: 50,
          adultCapacity: 1,
          childcapacity: 1,
        },
      ];
      roomModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockRooms),
      });

      const result = await service.findAll({
        minPrice: 80,
        maxPrice: 150,
        guests: 10,
      });

      // hotel-1 rooms: capacity (3+3) + (2+4) = 12 >= 10, price within [80, 150]
      // hotel-2 room: price 50 not in [80, 150] -> no valid rooms
      expect(result).toEqual([{ _id: 'hotel-1', name: 'Hotel 1' }]);
    });

    it('should exclude rooms with overlapping reservations when date filter is provided', async () => {
      const mockHotels = [{ _id: 'hotel-1', name: 'Hotel 1' }];
      model.find.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(mockHotels),
        }),
      });

      reservationModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue([{ roomIds: ['room-1'] }]),
      });

      const mockRooms = [
        {
          _id: 'room-1',
          hotelId: 'hotel-1',
          pricePerNight: 100,
          adultCapacity: 2,
          childcapacity: 0,
        },
        {
          _id: 'room-2',
          hotelId: 'hotel-1',
          pricePerNight: 100,
          adultCapacity: 2,
          childcapacity: 0,
        },
      ];
      roomModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockRooms),
      });

      // room-1 is reserved, room-2 is available (capacity 2)
      // Requesting 4 guests -> remaining capacity 2 < 4 -> hotel-1 excluded
      const result = await service.findAll({
        checkIn: '2026-10-01',
        checkOut: '2026-10-05',
        guests: 4,
      });

      expect(result).toEqual([]);
      expect(reservationModel.find).toHaveBeenCalled();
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
