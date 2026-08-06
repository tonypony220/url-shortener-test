import type { Slug } from '../domain/slug';
import type { LongUrl } from '../domain/url';

export interface ShortUrlRecord {
  slug: string;
  longUrl: string;
  clicks: number;
  createdAt: Date;
}

export interface UrlRepository {
  // throws AppError('slug_taken') when the slug is already in use
  insert(slug: Slug, longUrl: LongUrl): Promise<ShortUrlRecord>;

  // counts the click and returns the record in one go, so two visitors cannot overwrite each other
  recordClick(slug: Slug): Promise<ShortUrlRecord | null>;

  list(): Promise<ShortUrlRecord[]>;
}

// an interface is gone after compilation, so the container needs something real to look up
export const URL_REPOSITORY = Symbol('UrlRepository');
