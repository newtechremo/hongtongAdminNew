import { StatusService } from '../handler/status/status.service';
import { ConfigService } from '@nestjs/config';

export const statusProviders = [ConfigService, StatusService];
