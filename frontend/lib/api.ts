// hand-copied from the backend's http layer; a shared package is not worth it for three endpoints

// next.config.ts refuses to build or start without it
const API = process.env.NEXT_PUBLIC_API_URL!;

export interface ShortUrl {
  slug: string;
  longUrl: string;
  clicks: number;
}

export type ApiErrorCode = 'invalid_url' | 'invalid_slug' | 'reserved_slug' | 'slug_taken';

// an error the backend chose to send, as opposed to the network falling over
export class ApiError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message);
  }
}

async function intoError(res: Response): Promise<Error> {
  try {
    const body = await res.json();
    if (typeof body?.code === 'string' && typeof body?.message === 'string') {
      return new ApiError(body.code as ApiErrorCode, body.message);
    }
  } catch {
    // not JSON — fall through to the generic error
  }

  return new Error(`request failed with ${res.status}`);
}

export async function createShortUrl(url: string, customSlug?: string): Promise<ShortUrl> {
  const res = await fetch(`${API}/api/urls`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ url, customSlug }),
  });

  if (!res.ok) {
    throw await intoError(res);
  }

  return res.json();
}

export async function listUrls(): Promise<ShortUrl[]> {
  const res = await fetch(`${API}/api/urls`, { cache: 'no-store' });

  if (!res.ok) {
    throw await intoError(res);
  }

  return res.json();
}
