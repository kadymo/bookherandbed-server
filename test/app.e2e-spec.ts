/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-explicit-any */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

jest.mock('@nestjs/mongoose', () => {
  const original = jest.requireActual('@nestjs/mongoose');
  return {
    ...original,
    MongooseModule: {
      forRoot: () => ({
        module: class {},
        providers: [
          {
            provide: original.getConnectionToken(),
            useValue: {
              model: jest.fn(),
              close: jest.fn().mockResolvedValue(undefined),
            },
          },
        ],
        exports: [original.getConnectionToken()],
      }),
      forFeature: (models: any[]) => ({
        module: class {},
        providers: models.map((model) => ({
          provide: original.getModelToken(model.name),
          useValue: {},
        })),
        exports: models.map((model) => original.getModelToken(model.name)),
      }),
    },
  };
});

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  afterEach(async () => {
    await app.close();
  });
});
