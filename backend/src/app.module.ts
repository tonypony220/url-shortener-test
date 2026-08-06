import { Module } from '@nestjs/common';
import { UrlsController } from './http/urls.controller';
import { UrlsService } from './application/urls.service';
import { URL_REPOSITORY } from './application/url-repository.port';
import { PrismaService } from './infra/prisma.service';
import { PrismaUrlRepository } from './infra/prisma-url.repository';

@Module({
  controllers: [UrlsController],
  providers: [
    UrlsService,
    PrismaService,
    // the one line that decides which side of the port the app runs on
    { provide: URL_REPOSITORY, useClass: PrismaUrlRepository },
  ],
})
export class AppModule {}
