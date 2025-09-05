import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { FILE_SHARE_TONG_PLACE_PERMISSION_PROFILES_REPOSITORY } from '../../constants/ProvideConstants';
import {
  FindManyOptions,
  FindOneOptions,
  QueryRunner,
  Repository,
} from 'typeorm';
import { FileShareTongPlacePermissionProfile } from './entities/file-share-tong-place-permission-profile.entity';
import { CreateFileShareDto } from '../files/dto/create-file.dto';
import { FindFileShareDto } from '../files/dto/find-file.dto';
import { FileShareTongPlacePermissionProfileWithPKSelect } from './constants/file-share-tong-place-permission-profile.default-select';
import { UpdateFileDto } from '../files/dto/update-file.dto';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';

@Injectable()
export class FileShareTongPlacePermissionProfilesService {
  constructor(
    @Inject(FILE_SHARE_TONG_PLACE_PERMISSION_PROFILES_REPOSITORY)
    private readonly fileShareTongPlacePermissionProfilesRepository: Repository<FileShareTongPlacePermissionProfile>,
  ) {}

  async createFileShareTongPlacePermissionProfile(
    params: CreateFileShareDto,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const share = queryRunner.manager.create(
        FileShareTongPlacePermissionProfile,
      );
      Object.entries(params).forEach(([key, value]) => {
        if (value !== null || value !== undefined) {
          if (key.includes('contractor') || key.includes('partnerCompany'))
            return;
          share[key] = value;
        }
      });
      await queryRunner.manager.save(
        FileShareTongPlacePermissionProfile,
        share,
      );
      return share;
    } else {
      const share =
        this.fileShareTongPlacePermissionProfilesRepository.create();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== null || value !== undefined) {
          if (key.includes('contractor') || key.includes('partnerCompany'))
            return;
          share[key] = value;
        }
      });
      await this.fileShareTongPlacePermissionProfilesRepository.save(share);
      return share;
    }
  }

  async findOneFileShareTongPlacePermissionProfile(
    params: FindFileShareDto,
    queryRunner?: QueryRunner,
  ) {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        where[key] = value;
      }
    });
    const findOneOption: FindOneOptions<FileShareTongPlacePermissionProfile> = {
      select: FileShareTongPlacePermissionProfileWithPKSelect,
      where,
    };
    let fileShareTongPlacePermissionProfile: FileShareTongPlacePermissionProfile;
    if (queryRunner) {
      fileShareTongPlacePermissionProfile =
        await queryRunner.manager.findOne<FileShareTongPlacePermissionProfile>(
          FileShareTongPlacePermissionProfile,
          findOneOption,
        );
    } else {
      fileShareTongPlacePermissionProfile =
        await this.fileShareTongPlacePermissionProfilesRepository.findOne(
          findOneOption,
        );
    }
    return fileShareTongPlacePermissionProfile;
  }

  async findAllFileShareTongPlacePermissionProfile(
    params: FindFileShareDto,
    queryRunner?: QueryRunner,
  ) {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        where[key] = value;
      }
    });
    const findManyOption: FindManyOptions<FileShareTongPlacePermissionProfile> =
      {
        select: FileShareTongPlacePermissionProfileWithPKSelect,
        where,
      };
    let fileShareTongPlacePermissionProfile: FileShareTongPlacePermissionProfile[];
    if (queryRunner) {
      fileShareTongPlacePermissionProfile =
        await queryRunner.manager.find<FileShareTongPlacePermissionProfile>(
          FileShareTongPlacePermissionProfile,
          findManyOption,
        );
    } else {
      fileShareTongPlacePermissionProfile =
        await this.fileShareTongPlacePermissionProfilesRepository.find(
          findManyOption,
        );
    }
    return fileShareTongPlacePermissionProfile;
  }

  async updateFileShareTongPlacePermissionProfile(
    updateFileShareTongPlacePermissionProfile: FileShareTongPlacePermissionProfile,
    params: UpdateFileDto,
    queryRunner?: QueryRunner,
  ) {
    if (updateFileShareTongPlacePermissionProfile) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          if (key.includes('UUID')) return;
          updateFileShareTongPlacePermissionProfile[key] = value;
        }
      });
      if (queryRunner) {
        await queryRunner.manager.update<FileShareTongPlacePermissionProfile>(
          FileShareTongPlacePermissionProfile,
          { uuid: updateFileShareTongPlacePermissionProfile.uuid },
          updateFileShareTongPlacePermissionProfile,
        );
      } else {
        await this.fileShareTongPlacePermissionProfilesRepository.update(
          { uuid: updateFileShareTongPlacePermissionProfile.uuid },
          updateFileShareTongPlacePermissionProfile,
        );
      }
      return updateFileShareTongPlacePermissionProfile;
    } else {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} file share tong place permission profile.`,
      });
    }
  }
}
