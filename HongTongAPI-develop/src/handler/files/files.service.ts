import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  FILES_REPOSITORY,
  PROFILES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { User } from '../users/entities/user.entity';
import {
  FindManyOptions,
  FindOneOptions,
  QueryRunner,
  Repository,
} from 'typeorm';
import { File } from './entities/file.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { findUser } from '../../utils/findRelations/find-user';
import { findProfileWithUserUUID } from '../../utils/findRelations/find-profile';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { CreateFileDto } from './dto/create-file.dto';
import { FindFileDto } from './dto/find-file.dto';
import { FileDefaultSelect } from './constants/file.default-select';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { DeleteMultipleFileParamsDto } from '../../aws/multerStorageService/dto/delete-file-params.dto';
import { ConfigService } from '@nestjs/config';
import { UpdateFileDto } from './dto/update-file.dto';
import { EmployeeFeedback } from '../employee-feedback/entities/employee-feedback.entity';
import { isArray } from 'class-validator';
import { EmergencySirenSettingsEntity } from '../emergency-sirens/entities/emergency-siren-setting.entity';

@Injectable()
export class FilesService {
  constructor(
    @Inject(FILES_REPOSITORY)
    private readonly filesRepository: Repository<File>,
    @Inject(USERS_REPOSITORY)
    private readonly usersRepository: Repository<User>,
    @Inject(PROFILES_REPOSITORY)
    private readonly profilesRepository: Repository<Profile>,
    private readonly multerService: MulterService,
    private readonly configService: ConfigService,
  ) {}

  async createFile(
    params: CreateFileDto,
    queryRunner?: QueryRunner,
  ): Promise<File> {
    const [user, profile] = await Promise.all([
      findUser(params.userUUID, this.usersRepository, queryRunner),
      findProfileWithUserUUID(
        params.userUUID,
        this.profilesRepository,
        queryRunner,
      ),
    ]);
    if (queryRunner) {
      const file = queryRunner.manager.create(File);
      Object.entries(params).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        file[key] = value;
      });
      file.user = user;
      file.profile = profile;
      await queryRunner.manager.save(File, file);
      return file;
    } else {
      const file = this.filesRepository.create();
      Object.entries(params).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        file[key] = value;
      });
      file.user = user;
      file.profile = profile;
      await this.filesRepository.save(file);
      return file;
    }
  }

  async findOneFile(
    params: FindFileDto,
    queryRunner?: QueryRunner,
  ): Promise<File> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'fileUUID') {
          where['uuid'] = value;
        } else if (key === 'userUUID') {
          where['user'] = { uuid: value };
        } else {
          where[key] = value;
        }
      }
    });
    const findOneOption: FindOneOptions<File> = {
      select: FileDefaultSelect,
      where,
    };
    let file: File;
    if (queryRunner) {
      file = await queryRunner.manager.findOne<File>(File, findOneOption);
    } else {
      file = await this.filesRepository.findOne(findOneOption);
    }
    if (!file) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} file.`,
      });
    }
    return file;
  }

  async findAllFiles(
    params: FindFileDto,
    queryRunner?: QueryRunner,
  ): Promise<File[]> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'fileUUID') {
          where['uuid'] = value;
        } else if (key === 'userUUID') {
          where['user'] = { uuid: value };
        } else {
          where[key] = value;
        }
      }
    });
    const findManyOption: FindManyOptions<File> = {
      select: FileDefaultSelect,
      where,
    };
    let files: File[];
    if (queryRunner) {
      files = await queryRunner.manager.find<File>(File, findManyOption);
    } else {
      files = await this.filesRepository.find(findManyOption);
    }
    return files;
  }

  async updateFile(
    updateFile: File,
    params: UpdateFileDto,
    queryRunner?: QueryRunner,
  ) {
    if (updateFile) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          if (key.includes('UUID')) return;
          updateFile[key] = value;
        }
      });
      if (queryRunner) {
        await queryRunner.manager.update<File>(
          File,
          { uuid: updateFile.uuid },
          updateFile,
        );
      } else {
        await this.filesRepository.update(
          { uuid: updateFile.uuid },
          updateFile,
        );
      }
      return updateFile;
    } else {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} file.`,
      });
    }
  }

  async removePrivateFile(
    params: FindFileDto,
    queryRunner?: QueryRunner,
  ): Promise<File> {
    const file = await this.findOneFile(params, queryRunner);
    if (queryRunner) {
      const removedFile = await queryRunner.manager.remove(File, file);
      const deletePrivateFileParams = new DeleteMultipleFileParamsDto();
      deletePrivateFileParams.bucket =
        this.configService.get('S3BUCKET_PRIVATE');
      const fileURLList = [];
      if (file.url) fileURLList.push(file.url);
      if (file.thumbnail_url) fileURLList.push(file.thumbnail_url);
      deletePrivateFileParams.fileURLList = fileURLList;
      await this.multerService.deletePrivateFile(deletePrivateFileParams);
      return removedFile;
    } else {
      const removedFile = await this.filesRepository.remove(file);
      const deletePrivateFileParams = new DeleteMultipleFileParamsDto();
      deletePrivateFileParams.bucket =
        this.configService.get('S3BUCKET_PRIVATE');
      const fileURLList = [];
      if (file.url) fileURLList.push(file.url);
      if (file.thumbnail_url) fileURLList.push(file.thumbnail_url);
      deletePrivateFileParams.fileURLList = fileURLList;
      await this.multerService.deletePrivateFile(deletePrivateFileParams);
      return removedFile;
    }
  }
  async removePublicFile(
    params: FindFileDto,
    queryRunner?: QueryRunner,
  ): Promise<File> {
    const file = await this.findOneFile(params, queryRunner);
    const deletePublicFileParams = new DeleteMultipleFileParamsDto();
    const fileURLList = [];
    if (file.url) fileURLList.push(file.url);
    if (file.thumbnail_url) fileURLList.push(file.thumbnail_url);
    deletePublicFileParams.bucket = this.configService.get('S3BUCKET_PUBLIC');
    deletePublicFileParams.fileURLList = fileURLList;
    if (queryRunner) {
      const removedFile = await queryRunner.manager.remove(File, file);
      await this.multerService.deletePublicFile(deletePublicFileParams);
      return removedFile;
    } else {
      const removedFile = await this.filesRepository.remove(file);
      await this.multerService.deletePublicFile(deletePublicFileParams);
      return removedFile;
    }
  }

  async setEmployFeedBack(
    feedBack: EmployeeFeedback,
    createdFiles: File[] | File,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (isArray(createdFiles)) {
        for (const file of createdFiles) {
          file.employeeFeedBackUUID = feedBack.uuid;
        }

        const result = await queryRunner.manager.save(File, createdFiles);
        return result;
      }
      createdFiles.employeeFeedBackUUID = feedBack.uuid;
      const result = await queryRunner.manager.save(File, createdFiles);
      return result;
    }
    if (isArray(createdFiles)) {
      for (const file of createdFiles) {
        file.employeeFeedBackUUID = feedBack.uuid;
      }

      const result = await this.filesRepository.save(createdFiles);
      return result;
    }
    createdFiles.employeeFeedBackUUID = feedBack.uuid;
    const result = await this.filesRepository.save(createdFiles);
    return result;
  }

  async setEmergencySirenSetting(
    emergencySirenSetting: EmergencySirenSettingsEntity,
    createdFiles: File[] | File,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (isArray(createdFiles)) {
        for (const file of createdFiles) {
          file.emergencySirenSettingContractorUUID =
            emergencySirenSetting.contractorUUID;
          file.emergencySirenSettingTongPlaceUUID =
            emergencySirenSetting.tongPlaceUUID;
        }
        const result = await queryRunner.manager.save(File, createdFiles);
        return result;
      } else {
        createdFiles.emergencySirenSettingContractorUUID =
          emergencySirenSetting.contractorUUID;
        createdFiles.emergencySirenSettingTongPlaceUUID =
          emergencySirenSetting.tongPlaceUUID;
        const result = await queryRunner.manager.save(File, createdFiles);
        return result;
      }
    } else {
      if (isArray(createdFiles)) {
        for (const file of createdFiles) {
          file.emergencySirenSettingContractorUUID =
            emergencySirenSetting.contractorUUID;
          file.emergencySirenSettingTongPlaceUUID =
            emergencySirenSetting.tongPlaceUUID;
        }
        const result = await this.filesRepository.save(createdFiles);
        return result;
      }
      createdFiles.emergencySirenSettingContractorUUID =
        emergencySirenSetting.contractorUUID;
      createdFiles.emergencySirenSettingTongPlaceUUID =
        emergencySirenSetting.tongPlaceUUID;
      const result = await this.filesRepository.save(createdFiles);
      return result;
    }
  }
}
