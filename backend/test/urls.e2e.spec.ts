import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { URL_REPOSITORY } from '../src/application/url-repository.port';
import { InMemoryUrlRepository } from '../src/infra/in-memory-url.repository';
import { PrismaService } from '../src/infra/prisma.service';

describe('shortener over real http', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(URL_REPOSITORY)
      .useClass(InMemoryUrlRepository)
      // the stub keeps the suite off the database entirely
      .overrideProvider(PrismaService)
      .useValue({})
      .compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('shortens, resolves and reports errors end to end', async () => {
    const http = () => request(app.getHttpServer());

    await http().get('/health').expect(200, { status: 'ok' });

    const created = await http()
      .post('/api/urls')
      .send({ url: 'https://example.com/page' })
      .expect(201);
    // exact keys: anything extra here is a column leaking to the public
    expect(Object.keys(created.body).sort()).toEqual(['clicks', 'longUrl', 'slug']);
    expect(created.body.clicks).toBe(0);

    const slug: string = created.body.slug;
    await http()
      .get(`/api/resolve/${slug.toUpperCase()}`)
      .expect(200, { longUrl: 'https://example.com/page' });

    const list = await http().get('/api/urls').expect(200);
    expect(list.body).toEqual([{ slug, longUrl: 'https://example.com/page', clicks: 1 }]);

    await http()
      .post('/api/urls')
      .send({ url: 'https://example.com/promo', customSlug: 'promo' })
      .expect(201);

    const taken = await http()
      .post('/api/urls')
      .send({ url: 'https://example.com/other', customSlug: 'promo' })
      .expect(409);
    expect(taken.body.code).toBe('slug_taken');

    const invalid = await http().post('/api/urls').send({ url: 'javascript:alert(1)' }).expect(400);
    expect(invalid.body.code).toBe('invalid_url');

    const reserved = await http()
      .post('/api/urls')
      .send({ url: 'https://example.com', customSlug: 'api' })
      .expect(400);
    expect(reserved.body.code).toBe('reserved_slug');

    await http().get('/api/resolve/does-not-exist').expect(404);
    await http().get('/api/resolve/%21%21').expect(404);
  });
});
