import { Global, Module } from '@nestjs/common';
import { s3Provider } from './s3.provider';
import { cognitoProvider } from './cognito.provider';
import { MulterService } from './multerStorageService/MulterStorageService';
import { SESService } from './ses.service';
import { sesProvider } from './ses.provider';

@Global()
@Module({
  providers: [
    ...s3Provider,
    ...cognitoProvider,
    sesProvider,
    MulterService,
    SESService,
  ],
  imports: [],
  exports: [
    ...s3Provider,
    ...cognitoProvider,
    sesProvider,
    MulterService,
    SESService,
  ],
})
export class AwsModule {}
