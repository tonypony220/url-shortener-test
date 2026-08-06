import { Module } from '@nestjs/common';
import { UrlsController } from './http/urls.controller';
import { UrlsService } from './application/urls.service';
import { PrismaService } from './infra/prisma.service';

@Module({
  controllers: [UrlsController],
  providers: [UrlsService, PrismaService],
})
export class AppModule {}
