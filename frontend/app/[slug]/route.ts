const API = process.env.API_URL ?? 'http://localhost:8000';

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const res = await fetch(`${API}/api/resolve/${encodeURIComponent(slug)}`, { cache: 'no-store' });

  if (!res.ok) {
    // the slug comes straight from the address bar, so echoing it into HTML would be an XSS
    return new Response(
      '<!doctype html><meta charset="utf-8"><title>Not found</title>' +
        '<p>This short link does not exist. <a href="/">Create one?</a></p>',
      { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } },
    );
  }

  const { longUrl } = (await res.json()) as { longUrl: string };

  return Response.redirect(longUrl, 302);
}
