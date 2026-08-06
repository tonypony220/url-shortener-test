'use client';

import { useEffect, useReducer, useState } from 'react';
import { ApiError, createShortUrl, listUrls, type ShortUrl } from '../lib/api';
import { initialState, reduce } from '../lib/shorten-form';

export default function Home() {
  const [form, dispatch] = useReducer(reduce, initialState);
  // null means the list could not be loaded — different from an empty list
  const [links, setLinks] = useState<ShortUrl[] | null>([]);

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
          value={form.url}
          onChange={(e) => dispatch({ type: 'url_changed', value: e.target.value })}
          placeholder="https://example.com/very/long/path"
          className="border p-2"
        />
        <input
          value={form.customSlug}
          onChange={(e) => dispatch({ type: 'slug_changed', value: e.target.value })}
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
                dispatch({ type: 'link_copied' });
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
