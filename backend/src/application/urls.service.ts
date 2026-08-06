import { Inject, Injectable } from '@nestjs/common';
import { URL_REPOSITORY, type ShortUrlRecord, type UrlRepository } from './url-repository.port';
import { AppError } from '../domain/errors';
import { generateSlug, type Slug } from '../domain/slug';
import type { LongUrl } from '../domain/url';

const MAX_ATTEMPTS = 5;

@Injectable()
export class UrlsService {
  constructor(@Inject(URL_REPOSITORY) private readonly repo: UrlRepository) {}

  async create(longUrl: LongUrl, customSlug?: Slug): Promise<ShortUrlRecord> {
    // a slug the caller picked is their problem: say it is taken instead of quietly using another one
    if (customSlug) {
      return this.repo.insert(customSlug, longUrl);
    }

    // a generated one is ours, so a collision is just bad luck — draw again
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      try {
        return await this.repo.insert(generateSlug(), longUrl);
      } catch (error) {
        if (!(error instanceof AppError) || error.code !== 'slug_taken') {
          throw error;
        }
      }
    }

    throw new Error(`could not find a free slug in ${MAX_ATTEMPTS} attempts`);
  }

  list() {
    return this.repo.list();
  }

  // null, not a 404: what an empty result means to a visitor is the transport's business
  async resolve(slug: Slug): Promise<string | null> {
    const row = await this.repo.recordClick(slug);

    return row?.longUrl ?? null;
  }
}
