import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UserService } from './user.service';
import { User } from '../schemas/user.schema';

jest.mock('bcrypt', () => ({
  hash: jest.fn().mockResolvedValue('hashedPassword'),
}));

describe('UserService', () => {
  let service: UserService;
  let model: Record<string, jest.Mock> & jest.Mock;

  const mockUserModel = Object.assign(
    jest.fn().mockImplementation((dto: Record<string, unknown>) => ({
      ...dto,
      save: jest.fn().mockResolvedValue({ _id: 'id', ...dto }),
    })),
    {
      find: jest.fn(),
      findById: jest.fn(),
      findByIdAndUpdate: jest.fn(),
      findByIdAndDelete: jest.fn(),
      findOne: jest.fn(),
    },
  );

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getModelToken(User.name),
          useValue: mockUserModel,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    model = module.get<Record<string, jest.Mock> & jest.Mock>(
      getModelToken(User.name),
    );

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should throw BadRequestException if duplicate key error 11000 occurs', async () => {
      const createUserDto = {
        username: 'existing',
        email: 'existing@example.com',
        password: 'password123',
      };
      mockUserModel.mockImplementationOnce(() => ({
        ...createUserDto,
        save: jest.fn().mockRejectedValue({ code: 11000 }),
      }));

      await expect(service.create(createUserDto)).rejects.toThrow(
        'Email or username already exists',
      );
    });
  });

  describe('findAll', () => {
    it('should return an array of users', async () => {
      const mockUsers = [
        { _id: '1', email: 'user1@test.com' },
        { _id: '2', email: 'user2@test.com' },
      ];
      model.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUsers),
      });

      const result = await service.findAll();
      expect(result).toEqual(mockUsers);
      expect(model.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a user if found', async () => {
      const mockUser = { _id: 'id', email: 'test@example.com' };
      model.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });

      const result = await service.findOne('id');
      expect(result).toEqual(mockUser);
      expect(model.findById).toHaveBeenCalledWith('id');
    });

    it('should throw NotFoundException if user is not found', async () => {
      model.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.findOne('id')).rejects.toThrow(NotFoundException);
      expect(model.findById).toHaveBeenCalledWith('id');
    });
  });

  describe('update', () => {
    it('should update and return a user if found (without password)', async () => {
      const updateDto = { username: 'Updated Name' };
      const mockUser = {
        _id: 'id',
        email: 'test@example.com',
        username: 'Old Name',
        save: jest.fn().mockResolvedValue({
          _id: 'id',
          email: 'test@example.com',
          username: 'Updated Name',
        }),
      };
      model.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });

      const result = await service.update('id', updateDto);
      expect(result).toEqual({
        _id: 'id',
        email: 'test@example.com',
        username: 'Updated Name',
      });
      expect(mockUser.username).toBe('Updated Name');
      expect(mockUser.save).toHaveBeenCalled();
      expect(model.findById).toHaveBeenCalledWith('id');
      expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
    });

    it('should hash password when updating with password', async () => {
      const updateDto = { password: 'newPassword', username: 'Updated Name' };
      const expectedHashed = 'hashedPassword';
      (bcrypt.hash as jest.Mock).mockResolvedValue(expectedHashed);
      const mockUser: {
        _id: string;
        email: string;
        username: string;
        passwordHash?: string;
        save: jest.Mock;
      } = {
        _id: 'id',
        email: 'test@example.com',
        username: 'Old Name',
        save: jest.fn().mockResolvedValue({
          _id: 'id',
          email: 'test@example.com',
          username: 'Updated Name',
          passwordHash: expectedHashed,
        }),
      };
      model.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });

      const result = await service.update('id', updateDto);
      expect(bcrypt.hash).toHaveBeenCalledWith('newPassword', 10);
      expect(mockUser.passwordHash).toBe(expectedHashed);
      expect(mockUser.username).toBe('Updated Name');
      expect(mockUser.save).toHaveBeenCalled();
      expect(result).toEqual({
        _id: 'id',
        email: 'test@example.com',
        username: 'Updated Name',
        passwordHash: expectedHashed,
      });
      expect(model.findById).toHaveBeenCalledWith('id');
    });

    it('should throw NotFoundException if user is not found on update', async () => {
      model.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(
        service.update('id', { username: 'New Name' }),
      ).rejects.toThrow(NotFoundException);
      expect(model.findById).toHaveBeenCalledWith('id');
      expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('should remove and return the deleted user if found', async () => {
      const mockUser = { _id: 'id', email: 'test@example.com' };
      model.findByIdAndDelete.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });

      const result = await service.remove('id');
      expect(result).toEqual(mockUser);
      expect(model.findByIdAndDelete).toHaveBeenCalledWith('id');
    });

    it('should throw NotFoundException if user is not found on remove', async () => {
      model.findByIdAndDelete.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.remove('id')).rejects.toThrow(NotFoundException);
      expect(model.findByIdAndDelete).toHaveBeenCalledWith('id');
    });
  });

  describe('findByEmail', () => {
    it('should return a user if found by email', async () => {
      const mockUser = { _id: 'id', email: 'test@example.com' };
      model.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });

      const result = await service.findByEmail('test@example.com');
      expect(result).toEqual(mockUser);
      expect(model.findOne).toHaveBeenCalledWith({ email: 'test@example.com' });
    });

    it('should return null if no user found by email', async () => {
      model.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      const result = await service.findByEmail('notfound@example.com');
      expect(result).toBeNull();
      expect(model.findOne).toHaveBeenCalledWith({
        email: 'notfound@example.com',
      });
    });
  });
});
