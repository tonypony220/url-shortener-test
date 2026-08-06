'use client';

import { useEffect, useState } from 'react';
import { ApiError, createShortUrl, listUrls, type ShortUrl } from '../lib/api';

// phases are mutually exclusive, so one field instead of a tangle of booleans
type SubmitState =
  | { phase: 'idle' }
  | { phase: 'submitting' }
  | { phase: 'created'; slug: string; copied: boolean }
  | { phase: 'failed'; message: string };

export default function Home() {
  const [url, setUrl] = useState('');
  const [customSlug, setCustomSlug] = useState('');
  // null means the list could not be loaded — different from an empty list
  const [links, setLinks] = useState<ShortUrl[] | null>([]);
  const [submit, setSubmit] = useState<SubmitState>({ phase: 'idle' });

  async function refresh() {
    try {
      setLinks(await listUrls());
    } catch {
      setLinks(null);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function submitForm() {
    setSubmit({ phase: 'submitting' });

    try {
      const created = await createShortUrl(url.trim(), customSlug.trim() || undefined);
      setSubmit({ phase: 'created', slug: created.slug, copied: false });
      setUrl('');
      setCustomSlug('');
      await refresh();
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : 'could not reach the server, try again';
      setSubmit({ phase: 'failed', message });
    }
  }

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="mb-6 text-2xl font-semibold">URL Shortener</h1>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void submitForm();
        }}
        className="mb-4 flex flex-col gap-2"
      >
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com/very/long/path"
          className="border p-2"
        />
        <input
          value={customSlug}
          onChange={(e) => setCustomSlug(e.target.value)}
          placeholder="custom slug (optional)"
          className="border p-2"
        />
        <button
          type="submit"
          disabled={submit.phase === 'submitting'}
          className="bg-black p-2 text-white disabled:opacity-50"
        >
          {submit.phase === 'submitting' ? 'Shortening…' : 'Shorten'}
        </button>
      </form>

      <div className="mb-8 min-h-6 text-sm" aria-live="polite">
        {submit.phase === 'failed' && <p className="text-red-600">{submit.message}</p>}
        {submit.phase === 'created' && (
          <p className="text-green-700">
            Done:{' '}
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(new URL(submit.slug, window.location.href).href);
                setSubmit({ ...submit, copied: true });
              }}
              className="cursor-pointer underline"
            >
              /{submit.slug}
            </button>{' '}
            {submit.copied ? 'copied!' : '— click to copy'}
          </p>
        )}
      </div>

      {links === null ? (
        <p className="text-gray-500">Could not load links — is the backend running?</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {links.map((link) => (
            <li key={link.slug} className="flex gap-3 border-b pb-2">
              <a href={`/${link.slug}`} className="underline">
                /{link.slug}
              </a>
              <span className="flex-1 truncate text-gray-500">{link.longUrl}</span>
              <span>{link.clicks}</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
