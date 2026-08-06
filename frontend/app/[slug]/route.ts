const API = process.env.API_URL ?? 'http://localhost:8000';

function errorPage(status: number, message: string) {
  return new Response(
    '<!doctype html><meta charset="utf-8"><title>URL Shortener</title>' +
      `<p>${message} <a href="/">Go home?</a></p>`,
    { status, headers: { 'content-type': 'text/html; charset=utf-8' } },
  );
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let res: Response;
  try {
    res = await fetch(`${API}/api/resolve/${encodeURIComponent(slug)}`, { cache: 'no-store' });
  } catch {
    return errorPage(502, 'The backend is not reachable — try again in a moment.');
  }

  if (!res.ok) {
    // the slug comes straight from the address bar, so it must not be echoed into HTML
    return errorPage(404, 'This short link does not exist.');
  }

  const { longUrl } = (await res.json()) as { longUrl: string };

  return Response.redirect(longUrl, 302);
}
