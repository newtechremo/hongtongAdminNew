import { Controller } from '@nestjs/common';
import { FileShareContractorPermissionProfilesService } from './file-share-contractor-permission-profiles.service';

@Controller('file-share-contractor-permission-profiles')
export class FileShareContractorPermissionProfilesController {
  constructor(
    private readonly fileShareContractorPermissionProfilesService: FileShareContractorPermissionProfilesService,
  ) {}
}
