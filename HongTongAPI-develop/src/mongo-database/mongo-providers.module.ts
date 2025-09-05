import { Global, Module } from '@nestjs/common';
import { modelsProviders } from '../group-providers/models.providers';

@Global()
@Module({
  providers: modelsProviders,
  exports: modelsProviders,
})
export class MongoProvidersModule {}
