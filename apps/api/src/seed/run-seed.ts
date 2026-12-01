import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SeedModule } from './seed.module';
import { SeedService } from './seed.service';
import { loadConfig } from '../config';
import { resolve } from 'node:path';

@Module({
  imports: [
    MongooseModule.forRootAsync({ useFactory: () => ({ uri: loadConfig().mongoUrl }) }),
    SeedModule
  ]
})
class SeedRunnerModule {}

async function main() {
  const app = await NestFactory.createApplicationContext(SeedRunnerModule, { logger: ['error', 'log'] });
  const seed = app.get(SeedService);
  // explicit env wins; compiled dist layout falls back correctly
  const webRoot = process.env.SEED_WEB_ROOT ?? resolve(__dirname, '../../..');
  const result = await seed.run(webRoot);
  console.log(`seed complete: ${result.topics} topics, ${result.questions} questions, ` +
    `${result.sections} sections, ${result.scenarios} scenarios, ${result.visualLessons} visual lessons`);
  await app.close();
}

main().catch((err) => {
  console.error('seed failed:', err.message);
  process.exit(1);
});
