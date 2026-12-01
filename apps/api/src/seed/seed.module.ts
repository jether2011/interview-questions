import { Module } from '@nestjs/common';
import { ContentModule } from '../content/content.module';
import { SeedService } from './seed.service';

@Module({
  imports: [ContentModule],
  providers: [SeedService],
  exports: [SeedService]
})
export class SeedModule {}
