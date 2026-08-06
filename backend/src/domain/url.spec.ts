import { parseLongUrl } from './url';
import { AppError } from './errors';

describe('parseLongUrl', () => {
  it('accepts http and https', () => {
    expect(parseLongUrl('http://example.com/page')).toBe('http://example.com/page');
    expect(parseLongUrl('https://example.com/page?a=1#top')).toBe('https://example.com/page?a=1#top');
  });

  it('returns the normalized url', () => {
    expect(parseLongUrl('https://example.com')).toBe('https://example.com/');
    expect(parseLongUrl('  https://example.com/page  ')).toBe('https://example.com/page');
  });

  it.each([
    ['plain text', 'just some text'],
    ['protocol relative', '//evil.com'],
    ['javascript', 'javascript:alert(1)'],
    ['data', 'data:text/html,<script>alert(1)</script>'],
    ['ftp', 'ftp://example.com/file'],
    ['scheme without host', 'https://'],
    ['empty', ''],
    ['blank', '   '],
  ])('rejects %s', (_name, input) => {
    expect(() => parseLongUrl(input)).toThrow(AppError);
  });

  it.each([[42], [['https://example.com']], [null], [undefined], [{ url: 'https://example.com' }]])(
    'rejects %p because it is not a string',
    (input) => {
      expect(() => parseLongUrl(input)).toThrow(AppError);
    },
  );

  it('rejects urls that are too long', () => {
    expect(() => parseLongUrl(`https://example.com/${'x'.repeat(2048)}`)).toThrow(AppError);
  });

  it('reports the failure as invalid_url', () => {
    expect(() => parseLongUrl('javascript:alert(1)')).toThrow(
      expect.objectContaining({ code: 'invalid_url' }),
    );
  });
});
