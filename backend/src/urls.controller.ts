import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { AppError } from './domain/errors';
import { parseLongUrl } from './domain/url';
import { generateSlug, parseSlug, type Slug } from './domain/slug';

const prisma = new PrismaClient();

// until the exception filter lands, this is where a domain code turns into a status
function parseCreateBody(body: any) {
  try {
    return {
      longUrl: parseLongUrl(body?.url),
      slug: body?.customSlug ? parseSlug(body.customSlug) : generateSlug(),
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw new BadRequestException({ code: error.code, message: error.message });
    }
    throw error;
  }
}

@Controller('api')
export class UrlsController {
  @Post('urls')
  async create(@Body() body: any) {
    const { longUrl, slug } = parseCreateBody(body);

    return prisma.shortUrl.create({ data: { slug, longUrl } });
  }

  @Get('urls')
  list() {
    return prisma.shortUrl.findMany({ orderBy: { createdAt: 'desc' } });
  }

  @Get('resolve/:slug')
  async resolve(@Param('slug') raw: string) {
    let slug: Slug;
    try {
      // parsing also lowercases, which is what makes /Ab and /ab the same link
      slug = parseSlug(raw);
    } catch {
      // to a visitor, a slug that cannot exist and one that does not exist are the same thing
      throw new NotFoundException();
    }

    const row = await prisma.shortUrl.findUnique({ where: { slug } });
    if (!row) {
      throw new NotFoundException();
    }

    await prisma.shortUrl.update({ where: { slug }, data: { clicks: row.clicks + 1 } });
    return { longUrl: row.longUrl };
  }
}
