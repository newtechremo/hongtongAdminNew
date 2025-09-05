import { ConfigService } from '@nestjs/config';
import { FilesService } from '../../files/files.service';
import { USER_PREFIX } from '../../../aws/multerStorageService/constants/prefix-constant';
import { MulterService } from '../../../aws/multerStorageService/MulterStorageService';
import { FILE_ENUM } from '../../files/enum/file.enum';
import { QueryRunner } from 'typeorm';
import { CreateFileDto } from '../../files/dto/create-file.dto';
import { UploadSingleFileParamsDto } from '../../../aws/multerStorageService/dto/upload-file-params.dto';

export const createOtherFile = async (
  otherFiles: Express.Multer.File[],
  otherFile_thumbnails: Express.Multer.File[],
  userUUID: string,
  multerService: MulterService,
  filesService: FilesService,
  configService: ConfigService,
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
  await Promise.all(
    Array.from({ length: url_set.length }, (k, v) => {
      const createFileParams = new CreateFileDto({
        name: url_set[v].name,
        type: FILE_ENUM.OTHER_FILE,
        url: urlList[v],
        thumbnail_url: thumbnailUrlList[v],
        userUUID: userUUID,
      });
      return filesService.createFile(createFileParams, queryRunner);
    }),
  );
};
