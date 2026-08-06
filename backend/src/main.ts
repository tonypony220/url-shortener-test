import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

// no fallbacks: a missing var should stop the boot, not silently point somewhere
function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set — copy .env.example to .env`);
  }
  return value;
}

async function bootstrap() {
  const port = Number(requireEnv('PORT'));
  const corsOrigin = requireEnv('CORS_ORIGIN');

  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: corsOrigin });
  await app.listen(port);
}

void bootstrap();
