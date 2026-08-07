'use client';

import { useEffect, useReducer, useState } from 'react';
import { ApiError, createShortUrl, listUrls, type ShortUrl } from '../lib/api';
import { initialState, reduce } from '../lib/shorten-form';

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink';

function shortHref(slug: string) {
  return new URL(slug, window.location.href).href;
}

export default function Home() {
  const [form, dispatch] = useReducer(reduce, initialState);
  // null means the list could not be loaded — different from an empty list
  const [links, setLinks] = useState<ShortUrl[] | null>([]);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  async function refresh() {
    try {
      setLinks(await listUrls());
    } catch {
      setLinks(null);
    }
  }

  useEffect(() => {
    void refresh();

    // clicks happen in other tabs, so returning to this one re-fetches the counters
    const onVisible = () => {
      if (!document.hidden) void refresh();
    };
    window.addEventListener('focus', onVisible);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('focus', onVisible);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  async function submitForm() {
    if (form.submit.phase === 'submitting') return;
    dispatch({ type: 'submit_started' });

    try {
      const created = await createShortUrl(form.url.trim(), form.customSlug.trim() || undefined);
      dispatch({ type: 'submit_succeeded', created });
      await refresh();
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : 'could not reach the server, try again';
      dispatch({ type: 'submit_failed', message });
    }
  }

  const { submit } = form;

  return (
    // fixed top offset, not centering: a centred block would drift upwards as the list grows
    <main className="mx-auto max-w-2xl px-8 pt-[20vh] pb-16">
      <h1 className="mb-1 text-4xl font-semibold tracking-tight">URL Shortener</h1>
      <p className="mb-8 text-muted">Put in a link — get a shorter one!</p>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void submitForm();
        }}
        className="mb-4 flex flex-col gap-2"
      >
        <input
          value={form.url}
          onChange={(e) => dispatch({ type: 'url_changed', value: e.target.value })}
          placeholder="https://example.com/very/long/path"
          aria-label="long url"
          inputMode="url"
          className={`border border-line-strong p-2 placeholder:text-faint ${ring}`}
        />
        <input
          value={form.customSlug}
          onChange={(e) => dispatch({ type: 'slug_changed', value: e.target.value })}
          placeholder="custom slug (optional)"
          aria-label="custom slug"
          className={`border border-line-strong p-2 placeholder:text-faint ${ring}`}
        />
        <button
          type="submit"
          disabled={submit.phase === 'submitting'}
          className={`cursor-pointer bg-ink p-2 text-canvas disabled:opacity-50 ${ring}`}
        >
          {submit.phase === 'submitting' ? 'Shortening…' : 'Shorten'}
        </button>
      </form>

      <div className="mb-8 min-h-6 text-sm" aria-live="polite">
        {submit.phase === 'failed' && <p className="text-danger">{submit.message}</p>}
        {submit.phase === 'created' && (
          <p className="text-success">
            Done:{' '}
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(shortHref(submit.slug));
                dispatch({ type: 'link_copied' });
              }}
              className={`cursor-pointer font-mono underline ${ring}`}
            >
              /{submit.slug}
            </button>{' '}
            {submit.copied ? 'copied!' : '— click to copy'}
          </p>
        )}
      </div>

      {links === null ? (
        <p className="text-muted">Could not load links — is the backend running?</p>
      ) : links.length === 0 ? (
        <p className="text-muted">No links yet — make the first one!</p>
      ) : (
        <>
            <div className="mb-2 flex gap-3 text-xs tracking-wide text-faint uppercase">
              <span className="w-28 shrink-0">short</span>
              <span className="min-w-0 flex-1">original url</span>
              <span className="w-14 shrink-0" />
              <span className="w-12 shrink-0 text-right">clicks</span>
            </div>
            <ul className="flex flex-col gap-2">
              {links.map((link) => (
                <li key={link.slug} className="flex items-baseline gap-3 border-b border-line pb-2">
                  <a
                    href={`/${link.slug}`}
                    target="_blank"
                    rel="noopener"
                    className={`w-28 shrink-0 truncate font-mono underline ${ring}`}
                  >
                    /{link.slug}
                  </a>
                  <span className="min-w-0 flex-1 truncate font-mono text-sm text-muted">
                    {link.longUrl}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(shortHref(link.slug));
                      setCopiedSlug(link.slug);
                    }}
                    className={`w-14 shrink-0 cursor-pointer text-left font-mono text-xs text-faint hover:text-muted ${ring}`}
                  >
                    {copiedSlug === link.slug ? 'copied!' : 'copy'}
                  </button>
                  <span className="w-12 shrink-0 text-right font-mono">{link.clicks}</span>
                </li>
              ))}
            </ul>
        </>
      )}
    </main>
  );
}
