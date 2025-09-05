import { DATA_SOURCE } from '../constants/ProvideConstants';
import config from './database.config';
import { DataSource } from 'typeorm';

export const databaseProviders = [
  {
    provide: DATA_SOURCE,
    useFactory: async () => {
      const dataSource = new DataSource(config);
      return dataSource.initialize();
    },
  },
];
