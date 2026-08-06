import { Body, Controller, Get, NotFoundException, Param, Post } from '@nestjs/common';
import { UrlsService } from '../application/urls.service';
import { toPublicUrl } from './dto';
import { parseLongUrl } from '../domain/url';
import { parseSlug, type Slug } from '../domain/slug';

@Controller('api')
export class UrlsController {
  constructor(private readonly urls: UrlsService) {}

  @Post('urls')
  async create(@Body() body: any) {
    // the edge of the app: past this line nothing is a raw string any more.
    // A bad one throws an AppError and the filter turns it into a status.
    const longUrl = parseLongUrl(body?.url);
    const customSlug = body?.customSlug ? parseSlug(body.customSlug) : undefined;

    return toPublicUrl(await this.urls.create(longUrl, customSlug));
  }

  @Get('urls')
  async list() {
    return (await this.urls.list()).map(toPublicUrl);
  }

  @Get('resolve/:slug')
  async resolve(@Param('slug') raw: string) {
    let slug: Slug;
    try {
      // parsing also lowercases, which is what makes /Ab and /ab the same link
      slug = parseSlug(raw);
    } catch {
      // deliberately not letting the filter answer 400 here: to a visitor, a slug that cannot
      // exist and one that does not exist are the same thing, and 404 says less about us
      throw new NotFoundException();
    }

    const longUrl = await this.urls.resolve(slug);
    if (!longUrl) {
      throw new NotFoundException();
    }

    return { longUrl };
  }
}
