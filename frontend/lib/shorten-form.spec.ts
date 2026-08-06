import { describe, expect, it } from 'vitest';
import { type FormState, initialState, reduce } from './shorten-form';

const filled: FormState = {
  url: 'https://example.com/page',
  customSlug: 'promo',
  submit: { phase: 'idle' },
};

const created = { slug: 'promo', longUrl: 'https://example.com/page', clicks: 0 };

describe('shorten form', () => {
  it('tracks typing', () => {
    let state = reduce(initialState, { type: 'url_changed', value: 'https://a.co' });
    state = reduce(state, { type: 'slug_changed', value: 'abc' });
    expect(state).toEqual({ url: 'https://a.co', customSlug: 'abc', submit: { phase: 'idle' } });
  });

  it('clears the inputs only on success', () => {
    const state = reduce(filled, { type: 'submit_succeeded', created });
    expect(state.url).toBe('');
    expect(state.customSlug).toBe('');
    expect(state.submit).toEqual({ phase: 'created', slug: 'promo', copied: false });
  });

  it('keeps the typed values when the submit fails', () => {
    const state = reduce(filled, { type: 'submit_failed', message: 'taken' });
    expect(state.url).toBe(filled.url);
    expect(state.customSlug).toBe(filled.customSlug);
    expect(state.submit).toEqual({ phase: 'failed', message: 'taken' });
  });

  it('marks the fresh link as copied', () => {
    const success = reduce(filled, { type: 'submit_succeeded', created });
    const state = reduce(success, { type: 'link_copied' });
    expect(state.submit).toEqual({ phase: 'created', slug: 'promo', copied: true });
  });

  it('ignores a copy outside the created phase', () => {
    expect(reduce(filled, { type: 'link_copied' })).toEqual(filled);
  });

  it('ignores a repeated submit while one is in flight', () => {
    const once = reduce(filled, { type: 'submit_started' });
    expect(reduce(once, { type: 'submit_started' })).toBe(once);
  });

  it('submitting after a failure leaves the error behind', () => {
    const failed = reduce(filled, { type: 'submit_failed', message: 'taken' });
    const state = reduce(failed, { type: 'submit_started' });
    expect(state.submit).toEqual({ phase: 'submitting' });
  });
});
