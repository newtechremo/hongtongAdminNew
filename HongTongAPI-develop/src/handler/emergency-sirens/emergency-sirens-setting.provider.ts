import {
  DATA_SOURCE,
  EMERGENCY_SIREN_SETTINGS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { EmergencySirenSettingsEntity } from './entities/emergency-siren-setting.entity';

export const emergencySirensSettingProvider = [
  {
    provide: EMERGENCY_SIREN_SETTINGS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(EmergencySirenSettingsEntity),
    inject: [DATA_SOURCE],
  },
];
