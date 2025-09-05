import { Module } from '@nestjs/common';
import { SubscribePlansService } from './subscribe-plans.service';
import { SubscribePlansController } from './subscribe-plans.controller';
import { subscribePlansProviders } from '../../group-providers/subscribe-plans.providers';

@Module({
  controllers: [SubscribePlansController],
  providers: subscribePlansProviders,
  exports: [SubscribePlansService],
})
export class SubscribePlansModule {}
