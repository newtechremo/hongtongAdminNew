import { fcmProvider } from '../handler/emergency-sirens/fcm.provider';
import { ConfigService } from '@nestjs/config';
import { FcmService } from '../handler/emergency-sirens/fcm.service';

export const fcmProviders = [
  fcmProvider,
  // ...emergencySirensModelProvider,
  // ...fcmDeviceGroupModelProvider,
  FcmService,
  ConfigService,
];
