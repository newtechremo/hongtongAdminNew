import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { FILE_SHARE_CONTRACTOR_PERMISSION_PROFILES_REPOSITORY } from '../../constants/ProvideConstants';
import {
  FindManyOptions,
  FindOneOptions,
  QueryRunner,
  Repository,
} from 'typeorm';
import { FileShareContractorPermissionProfile } from './entities/file-share-contractor-permission-profile.entity';
import { CreateFileShareDto } from '../files/dto/create-file.dto';
import { FindFileShareDto } from '../files/dto/find-file.dto';
import { FileShareContractorPermissionProfileWithPKSelect } from './constants/file-share-contractor-permission-profile.default-select';
import { UpdateFileDto } from '../files/dto/update-file.dto';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';

@Injectable()
export class FileShareContractorPermissionProfilesService {
  constructor(
    @Inject(FILE_SHARE_CONTRACTOR_PERMISSION_PROFILES_REPOSITORY)
    private readonly fileShareContractorPermissionProfilesRepository: Repository<FileShareContractorPermissionProfile>,
  ) {}

  async createFileShareContractorPermissionProfile(
    params: CreateFileShareDto,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const share = queryRunner.manager.create(
        FileShareContractorPermissionProfile,
      );
      Object.entries(params).forEach(([key, value]) => {
        if (value !== null || value !== undefined) {
          if (key.includes('tongPlace') || key.includes('partnerCompany'))
            return;
          share[key] = value;
        }
      });
      await queryRunner.manager.save(
        FileShareContractorPermissionProfile,
        share,
      );
      return share;
    } else {
      const share =
        this.fileShareContractorPermissionProfilesRepository.create();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== null || value !== undefined) {
          if (key.includes('tongPlace') || key.includes('partnerCompany'))
            return;
          share[key] = value;
        }
      });
      await this.fileShareContractorPermissionProfilesRepository.save(share);
      return share;
    }
  }

  async findOneFileShareContractorPermissionProfile(
    params: FindFileShareDto,
    queryRunner?: QueryRunner,
  ) {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        where[key] = value;
      }
    });
    const findOneOption: FindOneOptions<FileShareContractorPermissionProfile> =
      {
        select: FileShareContractorPermissionProfileWithPKSelect,
        where,
      };
    let fileShareContractorPermissionProfile: FileShareContractorPermissionProfile;
    if (queryRunner) {
      fileShareContractorPermissionProfile =
        await queryRunner.manager.findOne<FileShareContractorPermissionProfile>(
          FileShareContractorPermissionProfile,
          findOneOption,
        );
    } else {
      fileShareContractorPermissionProfile =
        await this.fileShareContractorPermissionProfilesRepository.findOne(
          findOneOption,
        );
    }
    return fileShareContractorPermissionProfile;
  }

  async findAllFileShareContractorPermissionProfile(
    params: FindFileShareDto,
    queryRunner?: QueryRunner,
  ) {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        where[key] = value;
      }
    });
    const findManyOption: FindManyOptions<FileShareContractorPermissionProfile> =
      {
        select: FileShareContractorPermissionProfileWithPKSelect,
        where,
      };
    let fileShareContractorPermissionProfile: FileShareContractorPermissionProfile[];
    if (queryRunner) {
      fileShareContractorPermissionProfile =
        await queryRunner.manager.find<FileShareContractorPermissionProfile>(
          FileShareContractorPermissionProfile,
          findManyOption,
        );
    } else {
      fileShareContractorPermissionProfile =
        await this.fileShareContractorPermissionProfilesRepository.find(
          findManyOption,
        );
    }
    return fileShareContractorPermissionProfile;
  }

  async updateFileShareContractorPermissionProfile(
    updateFileShareContractorPermissionProfile: FileShareContractorPermissionProfile,
    params: UpdateFileDto,
    queryRunner?: QueryRunner,
  ) {
    if (updateFileShareContractorPermissionProfile) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          if (key.includes('UUID')) return;
          updateFileShareContractorPermissionProfile[key] = value;
        }
      });
      if (queryRunner) {
        await queryRunner.manager.update<FileShareContractorPermissionProfile>(
          FileShareContractorPermissionProfile,
          { uuid: updateFileShareContractorPermissionProfile.uuid },
          updateFileShareContractorPermissionProfile,
        );
      } else {
        await this.fileShareContractorPermissionProfilesRepository.update(
          { uuid: updateFileShareContractorPermissionProfile.uuid },
          updateFileShareContractorPermissionProfile,
        );
      }
      return updateFileShareContractorPermissionProfile;
    } else {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} file share contractor permission profile.`,
      });
    }
  }
}
