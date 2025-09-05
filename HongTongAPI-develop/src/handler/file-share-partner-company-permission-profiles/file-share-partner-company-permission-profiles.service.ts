import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { FILE_SHARE_PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY } from '../../constants/ProvideConstants';
import { FileSharePartnerCompanyPermissionProfile } from './entities/file-share-partner-company-permission-profile.entity';
import {
  FindManyOptions,
  FindOneOptions,
  QueryRunner,
  Repository,
} from 'typeorm';
import { CreateFileShareDto } from '../files/dto/create-file.dto';
import { FindFileShareDto } from '../files/dto/find-file.dto';
import { FileSharePartnerCompanyPermissionProfileWithPKSelect } from './constants/file-share-partner-company-permission-profile.default-select';
import { UpdateFileDto } from '../files/dto/update-file.dto';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';

@Injectable()
export class FileSharePartnerCompanyPermissionProfilesService {
  constructor(
    @Inject(FILE_SHARE_PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY)
    private readonly fileSharePartnerCompanyPermissionProfilesRepository: Repository<FileSharePartnerCompanyPermissionProfile>,
  ) {}

  async createFileSharePartnerCompanyPermissionProfile(
    params: CreateFileShareDto,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const share = queryRunner.manager.create(
        FileSharePartnerCompanyPermissionProfile,
      );
      Object.entries(params).forEach(([key, value]) => {
        if (value !== null || value !== undefined) {
          if (key.includes('contractor') || key.includes('tongPlace')) return;
          share[key] = value;
        }
      });
      await queryRunner.manager.save(
        FileSharePartnerCompanyPermissionProfile,
        share,
      );
      return share;
    } else {
      const share =
        this.fileSharePartnerCompanyPermissionProfilesRepository.create();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== null || value !== undefined) {
          if (key.includes('contractor') || key.includes('tongPlace')) return;
          share[key] = value;
        }
      });
      await this.fileSharePartnerCompanyPermissionProfilesRepository.save(
        share,
      );
      return share;
    }
  }

  async findOneFileSharePartnerCompanyPermissionProfile(
    params: FindFileShareDto,
    queryRunner?: QueryRunner,
  ) {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        where[key] = value;
      }
    });
    const findOneOption: FindOneOptions<FileSharePartnerCompanyPermissionProfile> =
      {
        select: FileSharePartnerCompanyPermissionProfileWithPKSelect,
        where,
      };
    let fileSharePartnerCompanyPermissionProfile: FileSharePartnerCompanyPermissionProfile;
    if (queryRunner) {
      fileSharePartnerCompanyPermissionProfile =
        await queryRunner.manager.findOne<FileSharePartnerCompanyPermissionProfile>(
          FileSharePartnerCompanyPermissionProfile,
          findOneOption,
        );
    } else {
      fileSharePartnerCompanyPermissionProfile =
        await this.fileSharePartnerCompanyPermissionProfilesRepository.findOne(
          findOneOption,
        );
    }
    return fileSharePartnerCompanyPermissionProfile;
  }

  async findAllFileSharePartnerCompanyPermissionProfile(
    params: FindFileShareDto,
    queryRunner?: QueryRunner,
  ) {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        where[key] = value;
      }
    });
    const findManyOption: FindManyOptions<FileSharePartnerCompanyPermissionProfile> =
      {
        select: FileSharePartnerCompanyPermissionProfileWithPKSelect,
        where,
      };
    let fileSharePartnerCompanyPermissionProfile: FileSharePartnerCompanyPermissionProfile[];
    if (queryRunner) {
      fileSharePartnerCompanyPermissionProfile =
        await queryRunner.manager.find<FileSharePartnerCompanyPermissionProfile>(
          FileSharePartnerCompanyPermissionProfile,
          findManyOption,
        );
    } else {
      fileSharePartnerCompanyPermissionProfile =
        await this.fileSharePartnerCompanyPermissionProfilesRepository.find(
          findManyOption,
        );
    }
    return fileSharePartnerCompanyPermissionProfile;
  }

  async updateFileSharePartnerCompanyPermissionProfile(
    updateFileSharePartnerCompanyPermissionProfile: FileSharePartnerCompanyPermissionProfile,
    params: UpdateFileDto,
    queryRunner?: QueryRunner,
  ) {
    if (updateFileSharePartnerCompanyPermissionProfile) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          if (key.includes('UUID')) return;
          updateFileSharePartnerCompanyPermissionProfile[key] = value;
        }
      });
      if (queryRunner) {
        await queryRunner.manager.update<FileSharePartnerCompanyPermissionProfile>(
          FileSharePartnerCompanyPermissionProfile,
          { uuid: updateFileSharePartnerCompanyPermissionProfile.uuid },
          updateFileSharePartnerCompanyPermissionProfile,
        );
      } else {
        await this.fileSharePartnerCompanyPermissionProfilesRepository.update(
          { uuid: updateFileSharePartnerCompanyPermissionProfile.uuid },
          updateFileSharePartnerCompanyPermissionProfile,
        );
      }
      return updateFileSharePartnerCompanyPermissionProfile;
    } else {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} file share partner company permission profile.`,
      });
    }
  }
}
