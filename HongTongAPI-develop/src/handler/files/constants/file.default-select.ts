import { FindOptionsSelect } from 'typeorm';
import { File } from '../entities/file.entity';

export const FileDefaultSelect: FindOptionsSelect<File> = {
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  type: true,
  name: true,
  url: true,
  thumbnail_url: true,
};

export const FileWithEmergencySirenSettingSelect: FindOptionsSelect<File> = {
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  type: true,
  name: true,
  url: true,
  thumbnail_url: true,
  emergencySirenSettingContractorUUID: true,
  emergencySirenSettingTongPlaceUUID: true,
};
