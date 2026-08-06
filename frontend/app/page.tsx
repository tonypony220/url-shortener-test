'use client';

import { useEffect, useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

export default function Home() {
  const [url, setUrl] = useState('');
  const [customSlug, setCustomSlug] = useState('');
  const [links, setLinks] = useState<any[]>([]);

  async function load() {
    const res = await fetch(`${API}/api/urls`, { cache: 'no-store' });
    setLinks(await res.json());
  }

  useEffect(() => {
    void load();
  }, []);

  async function submit(event: any) {
    event.preventDefault();

    await fetch(`${API}/api/urls`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, customSlug: customSlug || undefined }),
    });

    setUrl('');
    setCustomSlug('');
    await load();
  }

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="mb-6 text-2xl font-semibold">URL Shortener</h1>

      <form onSubmit={submit} className="mb-8 flex flex-col gap-2">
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
        <button type="submit" className="bg-black p-2 text-white">
          Shorten
        </button>
      </form>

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
    </main>
  );
}
