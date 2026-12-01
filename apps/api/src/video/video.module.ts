import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { VideoService } from './video.service';
import { VideoController, AdminVideoController } from './video.controller';
import { RenderJob, RenderJobSchema } from './video.schemas';
import { AuthModule } from '../auth/auth.module';
import { ContentApiModule } from '../content-api/content-api.module';

@Module({
  imports: [
    AuthModule,
    ContentApiModule,
    MongooseModule.forFeature([{ name: RenderJob.name, schema: RenderJobSchema }])
  ],
  controllers: [VideoController, AdminVideoController],
  providers: [VideoService],
  exports: [VideoService]
})
export class VideoModule {}
