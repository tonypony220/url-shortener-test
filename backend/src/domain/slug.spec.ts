import { generateSlug, parseSlug } from './slug';
import { AppError } from './errors';

describe('parseSlug', () => {
  it('accepts letters, digits, dash and underscore', () => {
    expect(parseSlug('my-link_2')).toBe('my-link_2');
  });

  it('is case insensitive: the lowercase form is the canonical one', () => {
    expect(parseSlug('MyLink')).toBe('mylink');
    expect(parseSlug('ABC')).toBe(parseSlug('abc'));
  });

  it('trims surrounding whitespace', () => {
    expect(parseSlug('  promo  ')).toBe('promo');
  });

  it.each([
    ['a slash, which would make the link unreachable', 'a/b'],
    ['a dot', 'a.b'],
    ['a path traversal', '..'],
    ['spaces inside', 'my link'],
    ['non-ascii', 'привет'],
    ['too short', 'ab'],
    ['too long', 'x'.repeat(33)],
    ['empty', ''],
  ])('rejects %s', (_name, input) => {
    expect(() => parseSlug(input)).toThrow(AppError);
  });

  it.each(['api', 'health', '_next', 'favicon', 'robots', 'sitemap', 'API'])(
    'rejects the reserved slug %p',
    (input) => {
      expect(() => parseSlug(input)).toThrow(expect.objectContaining({ code: 'reserved_slug' }));
    },
  );

  it.each([[42], [null], [undefined], [['ab']]])('rejects %p because it is not a string', (input) => {
    expect(() => parseSlug(input)).toThrow(AppError);
  });
});

describe('generateSlug', () => {
  it('produces a slug that survives its own parser', () => {
    const slug = generateSlug();
    expect(parseSlug(slug)).toBe(slug);
  });

  it('does not repeat itself', () => {
    const slugs = new Set(Array.from({ length: 100 }, generateSlug));
    expect(slugs.size).toBe(100);
  });
});
