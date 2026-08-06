const API = process.env.API_URL ?? 'http://localhost:8000';

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const res = await fetch(`${API}/api/resolve/${slug}`, { cache: 'no-store' });
  const { longUrl } = await res.json();

  return Response.redirect(longUrl, 302);
}
