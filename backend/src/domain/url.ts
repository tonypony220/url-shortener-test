import { AppError } from './errors';
import type { Brand } from './brand';

export type LongUrl = string & Brand<'LongUrl'>;

const ALLOWED_PROTOCOLS = ['http:', 'https:'];

// browsers and proxies start truncating well before this; nothing legitimate is longer
const MAX_LENGTH = 2048;

export function parseLongUrl(input: unknown): LongUrl {
  if (typeof input !== 'string') {
    throw new AppError('invalid_url', 'url must be a string');
  }

  const trimmed = input.trim();

  if (trimmed.length > MAX_LENGTH) {
    throw new AppError('invalid_url', `url must be at most ${MAX_LENGTH} characters`);
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new AppError('invalid_url', 'url must be absolute, like https://example.com/page');
  }

  // the redirect target ends up in a Location header, so javascript:, data: and friends stay out
  if (!ALLOWED_PROTOCOLS.includes(parsed.protocol)) {
    throw new AppError('invalid_url', 'url must use http or https');
  }

  if (!parsed.hostname) {
    throw new AppError('invalid_url', 'url must have a host');
  }

  return parsed.toString() as LongUrl;
}
