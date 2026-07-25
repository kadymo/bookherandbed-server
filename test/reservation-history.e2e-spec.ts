import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { getModelToken } from '@nestjs/mongoose';
import { Reservation } from './../src/reservation/schema/reservation.schema';
import { Model } from 'mongoose';

describe('ReservationController (e2e) - History', () => {
  let app: INestApplication;
  let reservationModel: Model<Reservation>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    reservationModel = moduleFixture.get<Model<Reservation>>(
      getModelToken(Reservation.name),
    );
  });

  afterEach(async () => {
    await reservationModel.deleteMany({});
    await app.close();
  });

  it('/reservation/history (GET) - should return empty array for user without reservations', () => {
    return request(app.getHttpServer())
      .get('/reservation/history')
      .expect(200)
      .expect((res) => {
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBe(0);
      });
  });

  it('/reservation/history (GET) - should return user reservations ordered by createdAt desc', async () => {
    const userId = 'mock-user-id';

    await reservationModel.create({
      userId,
      hotelId: 'h1',
      startDate: '2026-08-01',
      endDate: '2026-08-05',
      totalCost: 100,
    });
    // Adicionar um pequeno delay para garantir que o timestamp createdAt seja diferente
    await new Promise((resolve) => setTimeout(resolve, 100));
    await reservationModel.create({
      userId,
      hotelId: 'h2',
      startDate: '2026-09-01',
      endDate: '2026-09-05',
      totalCost: 200,
    });

    return request(app.getHttpServer())
      .get('/reservation/history')
      .expect(200)
      .expect((res) => {
        expect(res.body.length).toBe(2);
        const [first, second] = res.body;
        // As datas foram criadas na mesma sequência, então o segundo criado deve vir primeiro (ordem decrescente)
        expect(first.hotelId).toBe('h2');
        expect(second.hotelId).toBe('h1');
      });
  });
});
