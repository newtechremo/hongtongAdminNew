import { Controller } from '@nestjs/common';
import { FileShareTongPlacePermissionProfilesService } from './file-share-tong-place-permission-profiles.service';

@Controller('file-share-tong-place-permission-profiles')
export class FileShareTongPlacePermissionProfilesController {
  constructor(
    private readonly fileShareTongPlacePermissionProfilesService: FileShareTongPlacePermissionProfilesService,
  ) {}
}
