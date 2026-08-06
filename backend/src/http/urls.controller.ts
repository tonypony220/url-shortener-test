import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import { UrlsService } from '../application/urls.service';
import { AppError } from '../domain/errors';
import { parseLongUrl } from '../domain/url';
import { parseSlug, type Slug } from '../domain/slug';

// until the exception filter lands, this is where a domain code turns into a status
function parseCreateBody(body: any) {
  try {
    return {
      longUrl: parseLongUrl(body?.url),
      customSlug: body?.customSlug ? parseSlug(body.customSlug) : undefined,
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
  constructor(private readonly urls: UrlsService) {}

  @Post('urls')
  async create(@Body() body: any) {
    const { longUrl, customSlug } = parseCreateBody(body);

    try {
      return await this.urls.create(longUrl, customSlug);
    } catch (error) {
      if (error instanceof AppError && error.code === 'slug_taken') {
        throw new ConflictException({ code: error.code, message: error.message });
      }
      throw error;
    }
  }

  @Get('urls')
  list() {
    return this.urls.list();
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

    const longUrl = await this.urls.resolve(slug);
    if (!longUrl) {
      throw new NotFoundException();
    }

    return { longUrl };
  }
}
