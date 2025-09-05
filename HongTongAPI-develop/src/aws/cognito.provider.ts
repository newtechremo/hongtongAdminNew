import { ConfigService } from '@nestjs/config';

import { CognitoIdentityClient } from '@aws-sdk/client-cognito-identity';
import { fromEnv } from '@aws-sdk/credential-providers';
import { COGNITO_IDENTITY } from '../constants/ProvideConstants';

export const cognitoProvider = [
  {
    provide: COGNITO_IDENTITY,
    inject: [ConfigService],
    useFactory: (configService: ConfigService) => {
      const region = configService.get('S3BUCKET_REGION');
      return new CognitoIdentityClient({
        region,
        credentials: fromEnv(),
      });
    },
  },
];
