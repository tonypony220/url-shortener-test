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

const prisma = new PrismaClient();

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

@Controller('api')
export class UrlsController {
  @Post('urls')
  async create(@Body() body: any) {
    if (!body.url) {
      throw new BadRequestException('url is required');
    }

    let slug = body.customSlug;
    if (!slug) {
      slug = '';
      for (let i = 0; i < 7; i++) {
        slug += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
      }
    }

    return prisma.shortUrl.create({ data: { slug, longUrl: body.url } });
  }

  @Get('urls')
  list() {
    return prisma.shortUrl.findMany({ orderBy: { createdAt: 'desc' } });
  }

  @Get('resolve/:slug')
  async resolve(@Param('slug') slug: string) {
    const row = await prisma.shortUrl.findUnique({ where: { slug } });
    if (!row) {
      throw new NotFoundException();
    }

    await prisma.shortUrl.update({ where: { slug }, data: { clicks: row.clicks + 1 } });
    return { longUrl: row.longUrl };
  }
}
