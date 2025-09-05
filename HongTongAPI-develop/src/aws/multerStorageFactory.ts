import * as path from 'path';
import * as multerS3 from 'multer-s3';
import {
  CognitoIdentityClient,
  GetOpenIdTokenForDeveloperIdentityCommand,
} from '@aws-sdk/client-cognito-identity';
import { ListObjectsV2Command, S3 } from '@aws-sdk/client-s3';
import { Request } from 'express';

import { BadRequestException, Injectable } from '@nestjs/common';
import { fromEnv } from '@aws-sdk/credential-providers';
import { ConfigService } from '@nestjs/config';
import {
  MulterModuleOptions,
  MulterOptionsFactory,
} from '@nestjs/platform-express';
import { mime2ext } from '../constants/FileMimeConstants';
import { generateHeaderKey, generateObjectKey } from './generateObjectKey';

@Injectable()
export class MulterStorageConfigService implements MulterOptionsFactory {
  constructor(private readonly configService: ConfigService) {}

  returnConstants(
    constants:
      | 'bucket'
      | 'IdentityPoolId'
      | 'cognitoDevProviderName'
      | 'region'
      | 'cognitoIdentityClient'
      | 's3',
  ) {
    switch (constants) {
      case 'bucket':
        const bucket = this.configService.get('S3BUCKET_PROTECTED');
        return bucket;
      case 'IdentityPoolId':
        const IdentityPoolId = this.configService.get('COG_IDENTITY_POOL_ID');
        return IdentityPoolId;
      case 'cognitoDevProviderName':
        const cognitoDevProviderName = this.configService.get(
          'COG_DEV_PROVIDER_NAME',
        );
        return cognitoDevProviderName;
      case 'region':
        const region = this.configService.get('S3BUCKET_REGION');
        return region;
      case 'cognitoIdentityClient':
        const cognitoIdentityClient = new CognitoIdentityClient({
          region: this.configService.get('S3BUCKET_REGION'),
          credentials: fromEnv(),
        });
        return cognitoIdentityClient;
      case 's3':
        const s3 = new S3({
          apiVersion: '2006-03-01',
          region: this.configService.get('S3BUCKET_REGION'),
          credentials: fromEnv(),
        });
        return s3;
      default:
        return 'not supported value.';
    }
  }

  async createDevId(req: Request | any): Promise<string> {
    let devId;
    if (req.url.includes('users/')) {
      devId = `${req.decodedToken.user.user.uuid}`;
    } else {
      devId = `${req.decodedToken.user.user.uuid}`;
    }
    return devId;
  }

  async createIdentityId(req: Request | any) {
    const IdentityPoolId = this.returnConstants('IdentityPoolId');
    const cognitoDevProviderName = this.returnConstants(
      'cognitoDevProviderName',
    );
    const cognitoIdentityClient = this.returnConstants('cognitoIdentityClient');

    const devId = await this.createDevId(req);
    const command = new GetOpenIdTokenForDeveloperIdentityCommand({
      IdentityPoolId,
      Logins: {
        [cognitoDevProviderName]: devId, // different value for each user
      },
      TokenDuration: 15 * 60, // seconds
    });
    const { IdentityId } = await cognitoIdentityClient.send(command);
    return IdentityId;
  }

  async createMulterOptions(): Promise<MulterModuleOptions> {
    const bucket = this.returnConstants('bucket');
    const s3 = this.returnConstants('s3');

    return {
      storage: multerS3({
        s3,
        bucket,
        key: async (
          req: Request,
          file: { originalname: string; mimetype: string | number },
          cb: (arg0: null, arg1: string) => void,
        ) => {
          try {
            const IdentityId = await this.createIdentityId(req);
            let ext = path.extname(file.originalname); // 사용자가 업로드한 파일 명에서 확장자 추출
            if (!ext) ext = mime2ext[file.mimetype]; // 파일의 mimetype
            const filename = `${Date.now()}-${Math.floor(
              Math.random() * 900 + 100,
            )}${ext}`;
            const key = generateObjectKey(file, filename, IdentityId);
            if (!key)
              throw new BadRequestException({
                message: `${BadRequestException.name} invalid file property.`,
              });
            cb(null, key);
          } catch (e) {
            cb(null, e);
          }
        },
        contentType: multerS3.AUTO_CONTENT_TYPE,
      }),
    };
  }

  async s3FileSize(file: any, req: Request | any): Promise<number> {
    const bucket = this.returnConstants('bucket');
    const s3 = this.returnConstants('s3');
    const IdentityId = await this.createIdentityId(req);
    let startAfter: any;
    const allObjects = [];
    do {
      const params = {
        Bucket: bucket,
        Prefix: generateHeaderKey(file, IdentityId),
        StartAfter: startAfter,
      };
      const listObjectCommand = new ListObjectsV2Command(params);
      const listObject = await s3.send(listObjectCommand);
      if (listObject.Contents && Array.isArray(listObject.Contents)) {
        allObjects.push(...listObject.Contents);
        startAfter =
          listObject.Contents.length > 0
            ? listObject.Contents[listObject.Contents.length - 1].Key
            : null;
      } else {
        break;
      }
    } while (startAfter);

    let fileSize = 0;
    for (let i = 0; i < allObjects.length; i++) {
      fileSize += allObjects[i].Size;
    }
    return fileSize;
  }
}

// export const multerStorageFactory = () => {
//   const bucket = process.env.S3BUCKET_PROTECTED;
//   const IdentityPoolId = process.env.COG_IDENTITY_POOL_ID;
//   const cognitoDevProviderName = process.env.COG_DEV_PROVIDER_NAME_8;
//   const region = process.env.S3BUCKET_REGION;
//   const cognitoIdentityClient = new CognitoIdentityClient({
//     region,
//     credentials: fromEnv(),
//   });
//   const s3 = new S3({
//     apiVersion: '2006-03-01',
//     region,
//     credentials: fromEnv(),
//   });
//   return {
//     storage: multerS3({
//       s3,
//       bucket,
//       key: async (
//         req: Request,
//         file: { originalname: string; mimetype: string | number },
//         cb: (arg0: null, arg1: string) => void,
//       ) => {
//         const devId = `${req.decodedToken.user.user.uuid}`;
//         const command = new GetOpenIdTokenForDeveloperIdentityCommand({
//           IdentityPoolId,
//           Logins: {
//             [cognitoDevProviderName]: devId, // different value for each user
//           },
//           TokenDuration: 15 * 60, // seconds
//         });
//         const { IdentityId } = await cognitoIdentityClient.send(command);
//         let ext = path.extname(file.originalname);
//         if (!ext) ext = mime2ext[file.mimetype];
//         const filename = `${Date.now()}-${Math.floor(
//           Math.random() * 900 + 100,
//         )}${ext}`;
//         const key = generateObjectKey(file, filename, IdentityId);
//         if (!key)
//           throw new BadRequestException({
//             message: `${BadRequestException.name} invalid file property.`,
//           });
//         cb(null, key);
//       },
//     }),
//   };
// };
