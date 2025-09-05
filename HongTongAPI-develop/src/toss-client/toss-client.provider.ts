import { TOSS } from '../constants/ProvideConstants';
import { ConfigService } from '@nestjs/config';
import { TossClient } from './toss-client';
import { HttpService } from '@nestjs/axios';

export const tossClientProvider = {
  provide: TOSS,
  useFactory: (configService: ConfigService, httpService: HttpService) => {
    const secretKey = configService.get('TOSS_PAYMENTS_CLIENT_API_SECRET_KEY');
    const tossClient = new TossClient(httpService, secretKey);
    return tossClient;
  },
  inject: [ConfigService, HttpService],
};
