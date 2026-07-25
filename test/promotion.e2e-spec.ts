/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { PromotionType } from './../src/promotion/enum/promotion-type.enum';
import { UserRole } from './../src/user/enum/user.role';
import { getModelToken } from '@nestjs/mongoose';
import { User } from './../src/user/schemas/user.schema';
import { Model } from 'mongoose';

describe('PromotionController (e2e)', () => {
  let app: INestApplication;
  let userModel: Model<User>;
  let adminToken: string;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    userModel = moduleFixture.get<Model<User>>(getModelToken(User.name));
    await userModel.deleteMany({});

    // Register an admin user
    const adminData = {
      username: 'adminuser',
      email: 'admin@example.com',
      password: 'password123',
      role: UserRole.ADMIN,
    };

    await request(app.getHttpServer())
      .post('/auth/register')
      .send(adminData)
      .expect(201);

    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: adminData.email,
        password: adminData.password,
      })
      .expect(201);

    adminToken = loginRes.body.access_token;
  });

  afterEach(async () => {
    await userModel.deleteMany({});
    await app.close();
  });

  const promotionDto = {
    name: 'Desconto Familiar',
    description: 'Desconto para famílias numerosas',
    type: PromotionType.LARGE_FAMILY,
    discountValue: 15,
    isActive: true,
    startDate: '2026-07-01T00:00:00.000Z',
    endDate: '2026-07-31T23:59:59.000Z',
  };

  it('/promotions (POST)', () => {
    return request(app.getHttpServer())
      .post('/promotions')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(promotionDto)
      .expect(201)
      .expect((res) => {
        const body = res.body as { id: string; name: string };
        expect(body).toHaveProperty('id');
        expect(body.name).toEqual(promotionDto.name);
      });
  });

  it('/promotions (GET)', () => {
    return request(app.getHttpServer()).get('/promotions').expect(200);
  });
});
