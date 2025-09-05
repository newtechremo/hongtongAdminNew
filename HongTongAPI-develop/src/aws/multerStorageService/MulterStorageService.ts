import {
  CognitoIdentityClient,
  GetOpenIdTokenForDeveloperIdentityCommand,
} from '@aws-sdk/client-cognito-identity';
import {
  CopyObjectCommand,
  DeleteObjectCommand,
  DeleteObjectsCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { mime2ext } from '../../constants/FileMimeConstants';
import { COGNITO_IDENTITY, S3 } from '../../constants/ProvideConstants';
import {
  getKeyAndReplacedOriginalFileName,
  getWorkPlanFilePrefixRegExp,
  WorkPlanForVehicleOperationDocumentInputFileFormFieldKey,
} from '../../handler/documents/utils/input-file-prefix-string';
import { DefaultFilePropsType } from '../../handler/files/schemas/default-file.schema';
import { fileNameConverter } from '../../utils/fileNameConverter';
import {
  CopyFileParamsDto,
  CopyMultipleFileParamsDto,
  CopySingleFileParamsDto,
} from './dto/copy-file-params.dto';
import {
  DeleteFileParamsDto,
  DeleteMultipleFileParamsDto,
  DeleteSingleFileParamsDto,
} from './dto/delete-file-params.dto';
import {
  UploadFileParamsDto,
  UploadMultipleFileParamsDto,
  UploadSingleFileParamsDto,
} from './dto/upload-file-params.dto';

@Injectable()
export class MulterService {
  private readonly PUBLIC_CLOUD_FRONT_URL = 'd1rxmfxh2jh1k0.cloudfront.net';

  constructor(
    @Inject(S3)
    private readonly s3: S3Client,
    @Inject(COGNITO_IDENTITY)
    private cognitoIdentityClient: CognitoIdentityClient,
    private readonly configService: ConfigService,
  ) {}

  async deletePublicFile(params: DeleteFileParamsDto) {
    const Region = this.configService.get('S3BUCKET_REGION');
    const s3BaseURL = `https://${params.bucket}.s3.${Region}.amazonaws.com`;
    const splitToken = `${s3BaseURL}/`;
    if (params instanceof DeleteSingleFileParamsDto) {
      const replaceURL = params.fileURL.replace(
        this.PUBLIC_CLOUD_FRONT_URL,
        s3BaseURL,
      );
      if (replaceURL.split(splitToken).length < 2)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid url`,
        });
      const key = replaceURL.split(splitToken)[1];
      if (!key)
        throw new BadRequestException({
          message: `${MulterService.name} invalid parameter provide`,
        });
      const command = new DeleteObjectCommand({
        Bucket: params.bucket,
        Key: key,
      });
      const deleteResult = await this.s3.send(command);
      return true;
    } else if (params instanceof DeleteMultipleFileParamsDto) {
      const replacedURLList = params.fileURLList.map((url) =>
        url.replace(this.PUBLIC_CLOUD_FRONT_URL, s3BaseURL),
      );
      const keyList = replacedURLList
        .map((url) => url.split(splitToken)[1])
        .filter((key) => key !== undefined);
      const deleteTargetObjects = keyList.map((key) => {
        return {
          Key: key,
        };
      });
      const command = new DeleteObjectsCommand({
        Bucket: params.bucket,
        Delete: {
          Objects: deleteTargetObjects,
        },
      });
      await this.s3.send(command);
      return true;
    } else
      throw new InternalServerErrorException({
        message: `${MulterService.name} invalid parameter provide`,
      });
  }

  async deletePrivateFile(params: DeleteFileParamsDto) {
    const Region = this.configService.get('S3BUCKET_REGION');
    const s3BaseURL = `https://${params.bucket}.s3.${Region}.amazonaws.com`;
    const splitToken = `${s3BaseURL}/`;
    if (params instanceof DeleteSingleFileParamsDto) {
      const key = params.fileURL.split(splitToken)[1];
      if (!key)
        throw new BadRequestException({
          message: `${MulterService.name} invalid parameter provide`,
        });
      const command = new DeleteObjectCommand({
        Bucket: params.bucket,
        Key: key,
      });
      const deleteResult = await this.s3.send(command);
      return true;
    } else if (params instanceof DeleteMultipleFileParamsDto) {
      const keyList = params.fileURLList
        .map((url) => url.split(splitToken)[1])
        .filter((key) => key !== undefined);
      const deleteTargetObjects = keyList.map((key) => {
        return {
          Key: key,
        };
      });
      const command = new DeleteObjectsCommand({
        Bucket: params.bucket,
        Delete: {
          Objects: deleteTargetObjects,
        },
      });
      await this.s3.send(command);
      return true;
    } else
      throw new InternalServerErrorException({
        message: `${MulterService.name} invalid parameter provide`,
      });
  }

  async uploadPublicFile(params: UploadFileParamsDto) {
    const Region = this.configService.get('S3BUCKET_REGION');
    const s3BaseURL = `https://${params.bucket}.s3.${Region}.amazonaws.com`;
    const replaceTokenForS3Key = `${s3BaseURL}/`;
    if (params instanceof UploadSingleFileParamsDto) {
      let ext = path.extname(params.file.originalname); // 사용자가 업로드한 파일 명에서 확장자 추출
      if (!ext) ext = mime2ext[params.file.mimetype]; // 파일의 mimetype
      const filename = `${Date.now()}-${Math.floor(
        Math.random() * 900 + 100,
      )}${ext}`;
      const newKey = `${params.prefix}/${params.resourceUUID}/${params.file.fieldname}/${filename}`;
      const putObjectCommand = new PutObjectCommand({
        Bucket: params.bucket,
        Key: newKey,
        Body: params.file.buffer,
      });
      await this.s3.send(putObjectCommand);
      const s3Url = `${replaceTokenForS3Key}${newKey}`;
      const urlObject = new URL(s3Url);
      urlObject.hostname = this.PUBLIC_CLOUD_FRONT_URL;
      const updatedUrl = urlObject.href;
      return updatedUrl;
    } else if (params instanceof UploadMultipleFileParamsDto) {
      // 여러 파일 업로드 구현 필요
    }
  }
  async uploadFileWithReplacePrefixOriginalName(
    params: UploadSingleFileParamsDto,
    fieldName:
      | WorkPlanForVehicleOperationDocumentInputFileFormFieldKey
      | string,
    isPublic = false,
  ): Promise<{ url: string; key: string; name: string }> {
    const prefixRegExp = getWorkPlanFilePrefixRegExp(fieldName);
    if (!prefixRegExp)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} uploadPrivateFileWithPrefixMap not supported fieldName`,
      });
    const { key, originalFileName } = getKeyAndReplacedOriginalFileName(
      params.file,
      prefixRegExp,
    );
    params.file.originalname = originalFileName;
    if (isPublic) {
      const url = await this.uploadPublicFile(params);
      return {
        url,
        name: originalFileName,
        key,
      };
    }
    const url = await this.uploadPrivateFile(params);
    return {
      url,
      name: originalFileName,
      key,
    };
  }
  async uploadFilesInCreateWorkPlanDocument(
    prefix: string,
    resourceUUID: string,
    ignoreFileFields: string[],
    isPublic: boolean,
    files?: Record<string, Express.Multer.File[]>,
  ) {
    if (!files) return [];
    return await Promise.all(
      Object.entries(files)
        .filter(([key]) => !ignoreFileFields.includes(key))
        .map(([key, files]) => {
          if (files && files.length) {
            return files.map((file) =>
              this.uploadFileWithReplacePrefixOriginalName(
                new UploadSingleFileParamsDto({
                  bucket: isPublic
                    ? this.configService.get('S3BUCKET_PUBLIC')
                    : this.configService.get('S3BUCKET_PRIVATE'),
                  file,
                  prefix,
                  resourceUUID,
                }),
                key,
                false,
              ),
            );
          }
          return [];
        })
        .flat(),
    );
  }

  async uploadPrivateFile(params: UploadFileParamsDto) {
    const IdentityPoolId = this.configService.get('COG_IDENTITY_POOL_ID');
    const cognitoDevProviderName = this.configService.get(
      'COG_DEV_PROVIDER_NAME',
    );
    const Region = this.configService.get('S3BUCKET_REGION');
    const s3BaseURL = `https://${params.bucket}.s3.${Region}.amazonaws.com`;
    const replaceTokenForS3Key = `${s3BaseURL}/`;
    if (params instanceof UploadSingleFileParamsDto) {
      const getOpenIdTokenForDeveloperIdentityCommand =
        new GetOpenIdTokenForDeveloperIdentityCommand({
          IdentityPoolId, // Cognito Identity 풀의 고유 식별자
          Logins: {
            [cognitoDevProviderName]: `${params.resourceUUID}/${params.prefix}`,
          },
          TokenDuration: 15 * 60, // seconds
        });
      const { IdentityId } = await this.cognitoIdentityClient.send(
        getOpenIdTokenForDeveloperIdentityCommand,
      );
      let ext = path.extname(params.file.originalname); // 사용자가 업로드한 파일 명에서 확장자 추출
      if (!ext) ext = mime2ext[params.file.mimetype]; // 파일의 mimetype
      const filename = `${Date.now()}-${Math.floor(
        Math.random() * 900 + 100,
      )}${ext}`;
      const newKey = `${IdentityId}/${params.prefix}/${params.file.fieldname}/${filename}`;
      const putObjectCommand = new PutObjectCommand({
        Bucket: params.bucket,
        Key: newKey,
        Body: params.file.buffer,
      });
      await this.s3.send(putObjectCommand);
      const s3Url = `${replaceTokenForS3Key}${newKey}`;
      return s3Url;
    } else if (params instanceof UploadMultipleFileParamsDto) {
      // 여러 파일 업로드 구현 필요
    }
  }

  async uploadPrivateFileReturnDefaultFilePropsType(
    params: UploadFileParamsDto,
  ): Promise<DefaultFilePropsType> {
    const IdentityPoolId = this.configService.get('COG_IDENTITY_POOL_ID');
    const cognitoDevProviderName = this.configService.get(
      'COG_DEV_PROVIDER_NAME',
    );
    const Region = this.configService.get('S3BUCKET_REGION');
    const s3BaseURL = `https://${params.bucket}.s3.${Region}.amazonaws.com`;
    const replaceTokenForS3Key = `${s3BaseURL}/`;
    if (params instanceof UploadSingleFileParamsDto) {
      const getOpenIdTokenForDeveloperIdentityCommand =
        new GetOpenIdTokenForDeveloperIdentityCommand({
          IdentityPoolId, // Cognito Identity 풀의 고유 식별자
          Logins: {
            [cognitoDevProviderName]: `${params.resourceUUID}/${params.prefix}`,
          },
          TokenDuration: 15 * 60, // seconds
        });
      const { IdentityId } = await this.cognitoIdentityClient.send(
        getOpenIdTokenForDeveloperIdentityCommand,
      );
      let ext = path.extname(params.file.originalname); // 사용자가 업로드한 파일 명에서 확장자 추출
      if (!ext) ext = mime2ext[params.file.mimetype]; // 파일의 mimetype
      const filename = `${Date.now()}-${Math.floor(
        Math.random() * 900 + 100,
      )}${ext}`;
      const newKey = `${IdentityId}/${params.prefix}/${params.file.fieldname}/${filename}`;
      const putObjectCommand = new PutObjectCommand({
        Bucket: params.bucket,
        Key: newKey,
        Body: params.file.buffer,
      });
      await this.s3.send(putObjectCommand);
      const s3Url = `${replaceTokenForS3Key}${newKey}`;
      return {
        url: s3Url,
        name: fileNameConverter(params.file),
        sizeInBytes: params.file.size,
      };
    } else if (params instanceof UploadMultipleFileParamsDto) {
      // 여러 파일 업로드 구현 필요
    }
  }
  async uploadExtensionNotLimitedWithOriginalNamePublicFile(
    params: UploadSingleFileParamsDto,
  ): Promise<DefaultFilePropsType> {
    const Region = this.configService.get('S3BUCKET_REGION');
    const s3BaseURL = `https://${params.bucket}.s3.${Region}.amazonaws.com`;
    const replaceTokenForS3Key = `${s3BaseURL}/`;
    const fileName = fileNameConverter(params.file);
    const ext = path.extname(fileName);
    if (!ext)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid file. file extension not exist`,
      });
    const newKey = `${params.prefix}/${params.resourceUUID}/${params.file.fieldname}/${fileName}`;
    const putObjectCommand = new PutObjectCommand({
      Bucket: params.bucket,
      Key: newKey,
      Body: params.file.buffer,
    });
    await this.s3.send(putObjectCommand);
    const s3Url = `${replaceTokenForS3Key}${newKey}`;
    return {
      url: s3Url,
      name: fileNameConverter(params.file),
      sizeInBytes: params.file.size,
    };
  }

  async uploadExtensionNotLimitedWithOriginalNamePrivateFile(
    params: UploadSingleFileParamsDto,
  ): Promise<DefaultFilePropsType> {
    const IdentityPoolId = this.configService.get('COG_IDENTITY_POOL_ID');
    const cognitoDevProviderName = this.configService.get(
      'COG_DEV_PROVIDER_NAME',
    );
    const Region = this.configService.get('S3BUCKET_REGION');
    const s3BaseURL = `https://${params.bucket}.s3.${Region}.amazonaws.com`;
    const replaceTokenForS3Key = `${s3BaseURL}/`;
    const fileName = fileNameConverter(params.file);
    const ext = path.extname(fileName);
    if (!ext)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid file. file extension not exist`,
      });
    const getOpenIdTokenForDeveloperIdentityCommand =
      new GetOpenIdTokenForDeveloperIdentityCommand({
        IdentityPoolId, // Cognito Identity 풀의 고유 식별자
        Logins: {
          [cognitoDevProviderName]: `${params.resourceUUID}/${params.prefix}`,
        },
        TokenDuration: 15 * 60, // seconds
      });
    const { IdentityId } = await this.cognitoIdentityClient.send(
      getOpenIdTokenForDeveloperIdentityCommand,
    );
    const newKey = `${IdentityId}/${params.prefix}/${params.file.fieldname}/${fileName}`;
    const putObjectCommand = new PutObjectCommand({
      Bucket: params.bucket,
      Key: newKey,
      Body: params.file.buffer,
    });
    await this.s3.send(putObjectCommand);
    const s3Url = `${replaceTokenForS3Key}${newKey}`;
    return {
      url: s3Url,
      name: fileNameConverter(params.file),
      sizeInBytes: params.file.size,
    };
  }

  async copyPrivateFile(params: CopyFileParamsDto) {
    const IdentityPoolId = this.configService.get('COG_IDENTITY_POOL_ID');
    const cognitoDevProviderName = this.configService.get(
      'COG_DEV_PROVIDER_NAME',
    );
    const Region = this.configService.get('S3BUCKET_REGION');
    const s3BaseURL = `https://${params.sourceBucket}.s3.${Region}.amazonaws.com`;
    const replaceTokenForS3Key = `${s3BaseURL}/`;

    if (params instanceof CopySingleFileParamsDto) {
      const getOpenIdTokenForDeveloperIdentityCommand =
        new GetOpenIdTokenForDeveloperIdentityCommand({
          IdentityPoolId, // Cognito Identity 풀의 고유 식별자
          Logins: {
            [cognitoDevProviderName]: `${params.resourceUUID}/${params.prefix}`,
          },
          TokenDuration: 15 * 60, // seconds
        });
      const { IdentityId } = await this.cognitoIdentityClient.send(
        getOpenIdTokenForDeveloperIdentityCommand,
      );
      const sourceKey = params.fileUrl.replace(replaceTokenForS3Key, '');
      const fieldname = sourceKey.split('/')[2];
      const filename = sourceKey.split('/')[3];
      const newKey = `${IdentityId}/${params.prefix}/${fieldname}/${filename}`;
      const copyParams = {
        Bucket: params.destinationBucket,
        CopySource: `${params.sourceBucket}/${sourceKey}`,
        Key: newKey,
      };
      await this.s3.send(new CopyObjectCommand(copyParams));
      const s3Url = `${replaceTokenForS3Key}${newKey}`;
      return s3Url;
    } else if (params instanceof CopyMultipleFileParamsDto) {
      // 여러 파일 copy 구현 필요
    }
  }

  async getOpenIdTokenForDeveloperIdentityCommand(
    command: GetOpenIdTokenForDeveloperIdentityCommand,
  ) {
    try {
      const { IdentityId, Token } = await this.cognitoIdentityClient.send(
        command,
      );
      return { IdentityId, Token };
    } catch (e) {
      throw new InternalServerErrorException({
        message: e.message,
      });
    }
  }

  // async s3FileSize(params: FileSizeCheckDto): Promise<number> {
  //   const bucket = this.returnConstants('bucket');
  //   const s3 = this.returnConstants('s3');
  //   const IdentityId = await this.createIdentityId(req);
  //   let startAfter: any;
  //   const allObjects = [];
  //   do {
  //     const params = {
  //       Bucket: bucket,
  //       Prefix: generateHeaderKey(file, IdentityId),
  //       StartAfter: startAfter,
  //     };
  //     const listObjectCommand = new ListObjectsV2Command(params);
  //     const listObject = await s3.send(listObjectCommand);
  //     if (listObject.Contents && Array.isArray(listObject.Contents)) {
  //       allObjects.push(...listObject.Contents);
  //       startAfter =
  //         listObject.Contents.length > 0
  //           ? listObject.Contents[listObject.Contents.length - 1].Key
  //           : null;
  //     } else {
  //       break;
  //     }
  //   } while (startAfter);

  //   let fileSize = 0;
  //   for (let i = 0; i < allObjects.length; i++) {
  //     fileSize += allObjects[i].Size;
  //   }
  //   return fileSize;
  // }
}
