import { ConfigService } from '@nestjs/config';
import { SESClient } from '@aws-sdk/client-ses';
import { fromEnv } from '@aws-sdk/credential-providers';
import { SES } from '../constants/ProvideConstants';

export const sesProvider = {
  provide: SES,
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => {
    const sesClient = new SESClient({
      region: configService.get('S3BUCKET_REGION'),
      credentials: fromEnv(),
    });
    return sesClient;
  },
};
