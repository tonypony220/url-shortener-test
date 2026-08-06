import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { HealthController } from './http/health.controller';
import { UrlsController } from './http/urls.controller';
import { AppErrorFilter } from './http/app-error.filter';
import { UrlsService } from './application/urls.service';
import { URL_REPOSITORY } from './application/url-repository.port';
import { PrismaService } from './infra/prisma.service';
import { PrismaUrlRepository } from './infra/prisma-url.repository';

@Module({
  controllers: [HealthController, UrlsController],
  providers: [
    UrlsService,
    PrismaService,
    // the one line that decides which side of the port the app runs on
    { provide: URL_REPOSITORY, useClass: PrismaUrlRepository },
    // here and not in main.ts: a filter registered on the bootstrap instance is invisible
    // to tests that build the app from this module, and the e2e stage will do exactly that
    { provide: APP_FILTER, useClass: AppErrorFilter },
  ],
})
export class AppModule {}
