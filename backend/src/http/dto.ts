import type { ShortUrlRecord } from '../application/url-repository.port';

export interface PublicUrl {
  slug: string;
  longUrl: string;
  clicks: number;
}

// a record is a database row, so returning it as is publishes every column the table grows.
// Listing the fields by hand is what keeps id and createdAt on our side of the wire.
export function toPublicUrl(record: ShortUrlRecord): PublicUrl {
  return { slug: record.slug, longUrl: record.longUrl, clicks: record.clicks };
}
