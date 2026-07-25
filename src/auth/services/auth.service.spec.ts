import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { UserService } from '../../user/services/user.service';
import { AuthService } from './auth.service';
import { UserRole } from '../../user/enum/user.role';

jest.mock('bcrypt', () => ({
  compare: jest.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let usersService: { findByEmail: jest.Mock; create: jest.Mock };
  let jwtService: { signAsync: jest.Mock };

  beforeEach(async () => {
    usersService = {
      findByEmail: jest.fn(),
      create: jest.fn(),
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
      role: UserRole.USER,
    };

    usersService.findByEmail.mockResolvedValue(mockUser);
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);

    const result = await service.validateUser(
      'test@example.com',
      'plain-password',
    );

    expect(usersService.findByEmail).toHaveBeenCalledWith('test@example.com');
    expect(bcrypt.compare).toHaveBeenCalledWith(
      'plain-password',
      'hashed-password',
    );
    expect(result).toEqual({
      id: 'user-id',
      username: 'testuser',
      email: 'test@example.com',
      role: UserRole.USER,
    });
  });

  it('should throw UnauthorizedException when user is not found', async () => {
    usersService.findByEmail.mockResolvedValue(null);

    await expect(
      service.validateUser('missing@example.com', 'password'),
    ).rejects.toThrow(UnauthorizedException);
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
      id: 'user-id',
      username: 'testuser',
      email: 'test@example.com',
      role: UserRole.USER,
    });

    expect(jwtService.signAsync).toHaveBeenCalledWith({
      username: 'testuser',
      email: 'test@example.com',
      role: UserRole.USER,
      sub: 'user-id',
    });
    expect(result).toEqual({ access_token: 'jwt-token' });
  });

  it('should register a new user using UserService', async () => {
    const createUserDto = {
      username: 'newuser',
      email: 'new@example.com',
      password: 'password123',
    };

    const createdUser = {
      _id: 'new-id',
      username: 'newuser',
      email: 'new@example.com',
      role: UserRole.USER,
    };

    usersService.create.mockResolvedValue(createdUser);

    const result = await service.register(createUserDto);

    expect(usersService.create).toHaveBeenCalledWith(createUserDto);
    expect(result).toEqual({
      id: 'new-id',
      username: 'newuser',
      email: 'new@example.com',
      role: UserRole.USER,
    });
  });
});
