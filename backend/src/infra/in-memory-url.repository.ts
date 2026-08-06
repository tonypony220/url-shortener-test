import { Injectable } from '@nestjs/common';
import { AppError } from '../domain/errors';
import type { ShortUrlRecord, UrlRepository } from '../application/url-repository.port';
import type { Slug } from '../domain/slug';
import type { LongUrl } from '../domain/url';

// used by the tests: same contract, no database
@Injectable()
export class InMemoryUrlRepository implements UrlRepository {
  private readonly rows = new Map<string, ShortUrlRecord>();

  async insert(slug: Slug, longUrl: LongUrl): Promise<ShortUrlRecord> {
    if (this.rows.has(slug)) {
      throw new AppError('slug_taken', `"${slug}" is already taken`);
    }

    const row: ShortUrlRecord = { slug, longUrl, clicks: 0, createdAt: new Date() };
    this.rows.set(slug, row);

    return { ...row };
  }

  async recordClick(slug: Slug): Promise<ShortUrlRecord | null> {
    const row = this.rows.get(slug);
    if (!row) {
      return null;
    }

    row.clicks += 1;

    return { ...row };
  }

  async list(): Promise<ShortUrlRecord[]> {
    return [...this.rows.values()]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((row) => ({ ...row }));
  }
}
