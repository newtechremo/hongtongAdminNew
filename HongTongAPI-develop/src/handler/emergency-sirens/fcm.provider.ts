import { FCM } from '../../constants/ProvideConstants';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as util from 'util';
import * as path from 'path';
import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';

const readFile = util.promisify(fs.readFile);
export const fcmProvider = {
  provide: FCM,
  useFactory: async (configService: ConfigService) => {
    const serviceAccount = await readFile(
      path.join(process.cwd(), configService.get('FCM_CREDENTIALS_PATH')),
    );

    if (!getApps().length) {
      const serviceAccountJSON = JSON.parse(serviceAccount.toString());
      const app = admin.initializeApp({
        credential: admin.credential.cert(serviceAccountJSON),
      });
      return app;
    }
    return admin.app();
  },
  inject: [ConfigService],
};
