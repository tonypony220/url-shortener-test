import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { AppError } from '../domain/errors';
import type { ShortUrlRecord, UrlRepository } from '../application/url-repository.port';
import type { Slug } from '../domain/slug';
import type { LongUrl } from '../domain/url';

function isPrismaCode(error: unknown, code: string) {
  return typeof error === 'object' && error !== null && (error as { code?: unknown }).code === code;
}

@Injectable()
export class PrismaUrlRepository implements UrlRepository {
  constructor(private readonly prisma: PrismaService) {}

  async insert(slug: Slug, longUrl: LongUrl): Promise<ShortUrlRecord> {
    try {
      return await this.prisma.shortUrl.create({ data: { slug, longUrl } });
    } catch (error) {
      // let the unique index decide instead of asking first: between the question and the insert
      // someone else can take the slug
      if (isPrismaCode(error, 'P2002')) {
        throw new AppError('slug_taken', `"${slug}" is already taken`);
      }
      throw error;
    }
  }

  async recordClick(slug: Slug): Promise<ShortUrlRecord | null> {
    try {
      // one statement: the database adds up, so parallel visitors cannot lose each other's clicks
      return await this.prisma.shortUrl.update({
        where: { slug },
        data: { clicks: { increment: 1 } },
      });
    } catch (error) {
      if (isPrismaCode(error, 'P2025')) {
        return null;
      }
      throw error;
    }
  }

  list(): Promise<ShortUrlRecord[]> {
    return this.prisma.shortUrl.findMany({ orderBy: { createdAt: 'desc' } });
  }
}
