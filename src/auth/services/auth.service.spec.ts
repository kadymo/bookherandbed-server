import { NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { UserService } from '../../user/services/user.service';
import { AuthService } from './auth.service';

jest.mock('bcrypt', () => ({
  compare: jest.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let usersService: { findByEmail: jest.Mock };
  let jwtService: { signAsync: jest.Mock };

  beforeEach(async () => {
    usersService = {
      findByEmail: jest.fn(),
    };

    jwtService = {
      signAsync: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UserService,
          useValue: usersService,
        },
        {
          provide: JwtService,
          useValue: jwtService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should validate a user and return user data without passwordHash', async () => {
    const mockUser = {
      _id: 'user-id',
      username: 'testuser',
      email: 'test@example.com',
      passwordHash: 'hashed-password',
      toObject: () => ({
        _id: 'user-id',
        username: 'testuser',
        email: 'test@example.com',
        passwordHash: 'hashed-password',
      }),
    };

    usersService.findByEmail.mockResolvedValue(mockUser);
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);

    const result = await service.validateUser('test@example.com', 'plain-password');

    expect(usersService.findByEmail).toHaveBeenCalledWith('test@example.com');
    expect(bcrypt.compare).toHaveBeenCalledWith(
      'plain-password',
      'hashed-password',
    );
    expect(result).toEqual({
      _id: 'user-id',
      username: 'testuser',
      email: 'test@example.com',
    });
  });

  it('should throw NotFoundException when user is not found', async () => {
    usersService.findByEmail.mockResolvedValue(null);

    await expect(
      service.validateUser('missing@example.com', 'password'),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw UnauthorizedException when password is invalid', async () => {
    const mockUser = {
      toObject: () => ({
        _id: 'user-id',
        username: 'testuser',
        email: 'test@example.com',
        passwordHash: 'hashed-password',
      }),
    };

    usersService.findByEmail.mockResolvedValue(mockUser);
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);

    await expect(
      service.validateUser('test@example.com', 'wrong-password'),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should generate an access token for a valid user', async () => {
    jwtService.signAsync.mockResolvedValue('jwt-token');

    const result = await service.login({
      _id: 'user-id',
      username: 'testuser',
      email: 'test@example.com',
    });

    expect(jwtService.signAsync).toHaveBeenCalledWith({
      username: 'testuser',
      sub: 'user-id',
    });
    expect(result).toEqual({ access_token: 'jwt-token' });
  });
});
