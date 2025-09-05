import { ConfigService } from '@nestjs/config';
import { QueryRunner } from 'typeorm';
import { MulterService } from '../../../aws/multerStorageService/MulterStorageService';
import { USER_PREFIX } from '../../../aws/multerStorageService/constants/prefix-constant';
import { UploadSingleFileParamsDto } from '../../../aws/multerStorageService/dto/upload-file-params.dto';
import {
  CreateFileDto,
  CreateFileShareDto,
} from '../../files/dto/create-file.dto';
import { FILE_ENUM } from '../../files/enum/file.enum';
import { FilesService } from '../../files/files.service';
import { TongPlacePermissionProfile } from '../entities/tong-place-permission-profile.entity';
import { FileShareTongPlacePermissionProfilesService } from '../../file-share-tong-place-permission-profiles/file-share-tong-place-permission-profiles.service';

export const createTongPlacePermissionProfileOtherFile = async (
  otherFiles: Express.Multer.File[],
  otherFile_thumbnails: Express.Multer.File[],
  userUUID: string,
  multerService: MulterService,
  filesService: FilesService,
  configService: ConfigService,
  tongPlacePermissionProfile: TongPlacePermissionProfile,
  fileShareTongPlacePermissionProfilesService: FileShareTongPlacePermissionProfilesService,
  queryRunner?: QueryRunner,
) => {
  const url_set = Array.from({ length: otherFiles.length }, (k, v) => {
    const uploadOriginalParam = new UploadSingleFileParamsDto({
      bucket: configService.get('S3BUCKET_PRIVATE'),
      file: otherFiles[v],
      prefix: USER_PREFIX,
      resourceUUID: userUUID,
    });
    const thumbnailFile = otherFile_thumbnails.filter((item) =>
      item.originalname.includes(
        `${uploadOriginalParam.file.originalname.split('.')[0]}`,
      ),
    );
    const uploadThumbnailParam = new UploadSingleFileParamsDto({
      bucket: configService.get('S3BUCKET_PRIVATE'),
      file: thumbnailFile[0],
      prefix: USER_PREFIX,
      resourceUUID: userUUID,
    });
    return {
      url: multerService.uploadPrivateFile(uploadOriginalParam),
      thumbnail_url: multerService.uploadPrivateFile(uploadThumbnailParam),
      name: decodeURI(otherFiles[v].originalname),
    };
  });
  const urlList = await Promise.all(
    Array.from({ length: url_set.length }, (k, v) => {
      return url_set[v].url;
    }),
  );
  const thumbnailUrlList = await Promise.all(
    Array.from({ length: url_set.length }, (k, v) => {
      return url_set[v].thumbnail_url;
    }),
  );
  const fileList = await Promise.all(
    Array.from({ length: url_set.length }, (k, v) => {
      const createFileParams = new CreateFileDto({
        name: url_set[v].name,
        type: FILE_ENUM.TONG_PLACE_OTHER_FILE,
        url: urlList[v],
        thumbnail_url: thumbnailUrlList[v],
        userUUID: userUUID,
      });
      return filesService.createFile(createFileParams, queryRunner);
    }),
  );
  await Promise.all(
    Array.from({ length: fileList.length }, (k, v) => {
      const fileShareParams = new CreateFileShareDto({
        ...fileList[v],
        tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
        fileUUID: fileList[v].uuid,
        userUUID: userUUID,
      });
      return fileShareTongPlacePermissionProfilesService.createFileShareTongPlacePermissionProfile(
        fileShareParams,
        queryRunner,
      );
    }),
  );
};
