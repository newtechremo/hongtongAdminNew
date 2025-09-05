import { Global, Module } from '@nestjs/common';
import { databaseProviders } from './database.providers';
import { entitiesProviders } from '../group-providers/entities.providers';

@Global()
@Module({
  providers: [...databaseProviders, ...entitiesProviders],
  exports: [...databaseProviders, ...entitiesProviders],
})
export class DatabaseModule {}
