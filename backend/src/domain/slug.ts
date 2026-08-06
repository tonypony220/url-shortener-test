import { randomInt } from 'node:crypto';
import { AppError } from './errors';
import type { Brand } from './brand';

export type Slug = string & Brand<'Slug'>;

// lowercase only: slugs are compared case-insensitively, so the alphabet must not
// be able to produce two spellings of the same link
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';
const GENERATED_LENGTH = 7;

const MIN_LENGTH = 3;
const MAX_LENGTH = 32;
const SHAPE = /^[a-z0-9_-]+$/;

// short links sit at the root of the frontend, so anything the app serves there is off limits
const RESERVED = new Set(['api', 'health', '_next', 'favicon', 'robots', 'sitemap']);

export function parseSlug(input: unknown): Slug {
  if (typeof input !== 'string') {
    throw new AppError('invalid_slug', 'slug must be a string');
  }

  const normalized = input.trim().toLowerCase();

  if (normalized.length < MIN_LENGTH || normalized.length > MAX_LENGTH) {
    throw new AppError('invalid_slug', `slug must be ${MIN_LENGTH}-${MAX_LENGTH} characters`);
  }

  // a slug becomes a path segment; a slash or a space would make the link unreachable
  if (!SHAPE.test(normalized)) {
    throw new AppError('invalid_slug', 'slug may only contain a-z, 0-9, - and _');
  }

  if (RESERVED.has(normalized)) {
    throw new AppError('reserved_slug', `"${normalized}" is reserved`);
  }

  return normalized as Slug;
}

export function generateSlug(): Slug {
  let candidate = '';
  for (let i = 0; i < GENERATED_LENGTH; i++) {
    // randomInt, not Math.random: guessable slugs let anyone enumerate other people's links
    candidate += ALPHABET[randomInt(ALPHABET.length)];
  }

  // through the same parser, so generated slugs cannot drift away from the rules
  return parseSlug(candidate);
}
