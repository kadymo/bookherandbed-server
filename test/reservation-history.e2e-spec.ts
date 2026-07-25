/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { getModelToken } from '@nestjs/mongoose';
import { Reservation } from './../src/reservation/schema/reservation.schema';
import { User } from './../src/user/schemas/user.schema';
import { Model } from 'mongoose';

describe('ReservationController (e2e) - History', () => {
  let app: INestApplication;
  let reservationModel: Model<Reservation>;
  let userModel: Model<User>;
  let authToken: string;
  let testUserId: string;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    reservationModel = moduleFixture.get<Model<Reservation>>(
      getModelToken(Reservation.name),
    );
    userModel = moduleFixture.get<Model<User>>(getModelToken(User.name));

    await reservationModel.deleteMany({});
    await userModel.deleteMany({});

    const signupData = {
      username: 'testuser',
      email: 'testuser@example.com',
      password: 'password123',
    };

    const registerRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send(signupData)
      .expect(201);

    testUserId = registerRes.body.id;

    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: signupData.email,
        password: signupData.password,
      })
      .expect(201);

    authToken = loginRes.body.access_token;
  });

  afterEach(async () => {
    await reservationModel.deleteMany({});
    await userModel.deleteMany({});
    await app.close();
  });

  it('/reservation/history (GET) - should return 401 Unauthorized when no token is provided', () => {
    return request(app.getHttpServer()).get('/reservation/history').expect(401);
  });

  it('/reservation/history (GET) - should return 401 Unauthorized when an invalid token is provided', () => {
    return request(app.getHttpServer())
      .get('/reservation/history')
      .set('Authorization', 'Bearer token-invalido-aqui')
      .expect(401);
  });

  it('/reservation/history (GET) - should return empty array for user without reservations', () => {
    return request(app.getHttpServer())
      .get('/reservation/history')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200)
      .expect((res) => {
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBe(0);
      });
  });

  it('/reservation/history (GET) - should ensure data isolation between users', async () => {
    await reservationModel.create({
      userId: testUserId,
      hotelId: 'hotel-A',
      startDate: '2026-08-01',
      endDate: '2026-08-05',
      totalCost: 100,
    });

    const userBData = {
      username: 'userB',
      email: 'userb@example.com',
      password: 'password123',
    };
    const registerRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send(userBData)
      .expect(201);

    const userBId = registerRes.body.id;

    await reservationModel.create({
      userId: userBId,
      hotelId: 'hotel-B',
      startDate: '2026-09-01',
      endDate: '2026-09-05',
      totalCost: 200,
    });

    return request(app.getHttpServer())
      .get('/reservation/history')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.length).toBe(1);
        expect(res.body[0].hotelId).toBe('hotel-A');
        expect(res.body[0].userId).toBe(testUserId);
      });
  });

  it('/reservation/history (GET) - should return user reservations ordered by createdAt desc', async () => {
    await reservationModel.create({
      userId: testUserId,
      hotelId: 'h1',
      startDate: '2026-08-01',
      endDate: '2026-08-05',
      totalCost: 100,
    });

    await new Promise((resolve) => setTimeout(resolve, 100));
    await reservationModel.create({
      userId: testUserId,
      hotelId: 'h2',
      startDate: '2026-09-01',
      endDate: '2026-09-05',
      totalCost: 200,
    });

    return request(app.getHttpServer())
      .get('/reservation/history')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.length).toBe(2);
        const [first, second] = res.body;
        expect(first.hotelId).toBe('h2');
        expect(second.hotelId).toBe('h1');
      });
  });
});
