import { Controller } from '@nestjs/common';
import { FileSharePartnerCompanyPermissionProfilesService } from './file-share-partner-company-permission-profiles.service';

@Controller('file-share-partner-company-permission-profiles')
export class FileSharePartnerCompanyPermissionProfilesController {
  constructor(
    private readonly fileSharePartnerCompanyPermissionProfilesService: FileSharePartnerCompanyPermissionProfilesService,
  ) {}
}
