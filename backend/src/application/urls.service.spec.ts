import { UrlsService } from './urls.service';
import { InMemoryUrlRepository } from '../infra/in-memory-url.repository';
import * as slugs from '../domain/slug';
import { parseSlug, type Slug } from '../domain/slug';
import { parseLongUrl } from '../domain/url';

const longUrl = parseLongUrl('https://example.com/page');
const otherUrl = parseLongUrl('https://example.com/other');

function makeService() {
  const repo = new InMemoryUrlRepository();

  return { repo, service: new UrlsService(repo) };
}

afterEach(() => jest.restoreAllMocks());

describe('create', () => {
  it('stores the link under the slug the caller picked', async () => {
    const { service } = makeService();

    const row = await service.create(longUrl, parseSlug('promo'));

    expect(row).toMatchObject({ slug: 'promo', longUrl, clicks: 0 });
  });

  it('refuses a slug somebody already took', async () => {
    const { service } = makeService();
    await service.create(longUrl, parseSlug('promo'));

    await expect(service.create(otherUrl, parseSlug('promo'))).rejects.toThrow(
      expect.objectContaining({ code: 'slug_taken' }),
    );
  });

  it('generates a slug when the caller did not pick one', async () => {
    const { service } = makeService();

    const row = await service.create(longUrl);

    expect(row.slug).toHaveLength(7);
  });

  it('draws again when the generated slug collides', async () => {
    const { service } = makeService();
    await service.create(longUrl, parseSlug('taken01'));
    jest
      .spyOn(slugs, 'generateSlug')
      .mockReturnValueOnce('taken01' as Slug)
      .mockReturnValueOnce('free001' as Slug);

    const row = await service.create(otherUrl);

    expect(row.slug).toBe('free001');
  });

  it('gives up when it keeps colliding', async () => {
    const { service } = makeService();
    await service.create(longUrl, parseSlug('taken01'));
    jest.spyOn(slugs, 'generateSlug').mockReturnValue('taken01' as Slug);

    await expect(service.create(otherUrl)).rejects.toThrow(/could not find a free slug/);
  });
});

describe('resolve', () => {
  it('returns the target and counts the click', async () => {
    const { repo, service } = makeService();
    await service.create(longUrl, parseSlug('promo'));

    await expect(service.resolve(parseSlug('promo'))).resolves.toBe(longUrl);
    await expect(service.resolve(parseSlug('promo'))).resolves.toBe(longUrl);

    expect((await repo.list())[0].clicks).toBe(2);
  });

  it('returns null for a slug nobody registered', async () => {
    const { service } = makeService();

    await expect(service.resolve(parseSlug('nothing'))).resolves.toBeNull();
  });

  it('does not count a click on a slug that does not exist', async () => {
    const { repo, service } = makeService();
    await service.create(longUrl, parseSlug('promo'));

    await service.resolve(parseSlug('nothing'));

    expect((await repo.list())[0].clicks).toBe(0);
  });
});

describe('list', () => {
  it('returns every link', async () => {
    const { service } = makeService();
    await service.create(longUrl, parseSlug('one11'));
    await service.create(otherUrl, parseSlug('two22'));

    expect((await service.list()).map((row) => row.slug).sort()).toEqual(['one11', 'two22']);
  });
});
