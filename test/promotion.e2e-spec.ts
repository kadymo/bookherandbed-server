/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { PromotionType } from './../src/promotion/enum/promotion-type.enum';

describe('PromotionController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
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
