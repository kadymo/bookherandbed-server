import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../../user/enum/user.role';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: { login: jest.Mock; register: jest.Mock };

  beforeEach(async () => {
    authService = {
      login: jest.fn(),
      register: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: authService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('should register a new user', async () => {
      const createUserDto = {
        username: 'test',
        email: 'test@example.com',
        password: 'password123',
      };
      const userResponse = {
        id: '123',
        username: 'test',
        email: 'test@example.com',
        role: UserRole.USER,
      };
      authService.register.mockResolvedValue(userResponse);

      const result = await controller.register(createUserDto);

      expect(authService.register).toHaveBeenCalledWith(createUserDto);
      expect(result).toEqual(userResponse);
    });
  });

  describe('login', () => {
    it('should return access token on successful login', async () => {
      const user = {
        id: '123',
        username: 'test',
        email: 'test@example.com',
        role: UserRole.USER,
      };
      authService.login.mockResolvedValue({ access_token: 'jwt-token' });

      const result = await controller.login(user, {
        email: 'test@example.com',
        password: 'pass',
      });

      expect(authService.login).toHaveBeenCalledWith(user);
      expect(result).toEqual({ access_token: 'jwt-token' });
    });
  });

  describe('getProfile', () => {
    it('should return current user profile from request', () => {
      const user = {
        sub: '123',
        username: 'test',
        email: 'test@example.com',
        role: UserRole.USER,
      };
      expect(controller.getProfile(user)).toEqual(user);
    });
  });
});
