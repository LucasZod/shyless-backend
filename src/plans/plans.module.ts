import { Module } from '@nestjs/common';
import { PlansService } from './plans.service';
import { PlansController } from './plans.controller';
import { CoreModule } from 'src/core/core.module';

@Module({
  imports: [CoreModule],
  providers: [PlansService],
  controllers: [PlansController],
  exports: [PlansService]
})
export class PlansModule {}
