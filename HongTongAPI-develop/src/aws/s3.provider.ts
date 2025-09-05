import { ConfigService } from '@nestjs/config';
import { S3 as s3 } from '@aws-sdk/client-s3';
import { fromEnv } from '@aws-sdk/credential-providers';
import { S3 } from '../constants/ProvideConstants';

export const s3Provider = [
  {
    provide: S3,
    inject: [ConfigService],
    useFactory: (configService: ConfigService) => {
      const region = configService.get('S3BUCKET_REGION');
      return new s3({
        apiVersion: '2006-03-01',
        region,
        credentials: fromEnv(),
      });
    },
  },
];
