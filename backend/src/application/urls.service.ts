import { Injectable } from '@nestjs/common';
import { PrismaService } from '../infra/prisma.service';
import { generateSlug, type Slug } from '../domain/slug';
import type { LongUrl } from '../domain/url';

@Injectable()
export class UrlsService {
  constructor(private readonly prisma: PrismaService) {}

  create(longUrl: LongUrl, customSlug?: Slug) {
    return this.prisma.shortUrl.create({
      data: { slug: customSlug ?? generateSlug(), longUrl },
    });
  }

  list() {
    return this.prisma.shortUrl.findMany({ orderBy: { createdAt: 'desc' } });
  }

  // null, not a 404: what an empty result means to a visitor is the transport's business
  async resolve(slug: Slug): Promise<string | null> {
    const row = await this.prisma.shortUrl.findUnique({ where: { slug } });
    if (!row) {
      return null;
    }

    await this.prisma.shortUrl.update({ where: { slug }, data: { clicks: row.clicks + 1 } });
    return row.longUrl;
  }
}
