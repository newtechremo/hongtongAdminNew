import { Module } from '@nestjs/common';
import { QuotaTemplatesController } from './quota-templates.controller';
import { quotaTemplatesProviders } from '../../group-providers/quota-templates.providers';

@Module({
  controllers: [QuotaTemplatesController],
  providers: quotaTemplatesProviders,
})
export class QuotaTemplatesModule {}
