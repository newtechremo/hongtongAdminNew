import {
  AUTH_TEMPORARY_AUTHORIZATION_CODE_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { AuthTemporaryAuthorizationCode } from './entities/auth-temporary-authorization-code.entity';

export const authTemporaryAuthorizationCodesProvider = [
  {
    provide: AUTH_TEMPORARY_AUTHORIZATION_CODE_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(AuthTemporaryAuthorizationCode),
    inject: [DATA_SOURCE],
  },
];
