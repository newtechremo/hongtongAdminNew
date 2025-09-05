import { FindOptionsSelect } from 'typeorm';
import { EmergencySirenSettingsEntity } from '../entities/emergency-siren-setting.entity';
import {
  FileDefaultSelect,
  FileWithEmergencySirenSettingSelect,
} from '../../files/constants/file.default-select';

export const EmergencySettingDefaultSelect: FindOptionsSelect<EmergencySirenSettingsEntity> =
  {
    contractorUUID: true,
    tongPlaceUUID: true,
    emergencyShelter: true,
    emergencyShelterCoordinates: {
      longitude: true,
      latitude: true,
    },
    possibleInitiateStartedAt: true,
    possibleInitiateEndedAt: true,
    initiateMode: true,
    initiateModeNumber: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };

export const EmergencySirenSettingWithFileSelect: FindOptionsSelect<EmergencySirenSettingsEntity> =
  {
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    contractorUUID: true,
    tongPlaceUUID: true,
    emergencyShelter: true,
    emergencyShelterCoordinates: {
      longitude: true,
      latitude: true,
    },
    possibleInitiateStartedAt: true,
    possibleInitiateEndedAt: true,
    initiateMode: true,
    initiateModeNumber: true,
    images: FileWithEmergencySirenSettingSelect,
  };
