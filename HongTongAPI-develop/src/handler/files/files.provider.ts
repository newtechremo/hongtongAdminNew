import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  FILES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { File } from './entities/file.entity';

export const filesProvider = [
  {
    provide: FILES_REPOSITORY,
    useFactory: (dataSource: DataSource) => dataSource.getRepository(File),
    inject: [DATA_SOURCE],
  },
];
