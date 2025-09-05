import { AnnouncementDocument } from '../../announcements/schemas/announcement.schema';
import { IsEnum, IsUUID } from 'class-validator';
import { USER_TYPE } from '../../users/enum/user-type.enum';
import { TRole } from '../../../guard/dto/role-guard.dto';

export class FindPermissionWithUserUUIDListAndAnnouncementDto {
  userUUIDList: string[];
  announcement: AnnouncementDocument;
}
export class FindContractorPermissionListWithOutRelationDto {
  @IsUUID(4)
  contractorUUID: string;
  @IsEnum(USER_TYPE, { each: true })
  roles: TRole[];
}
export class FindPartnerCompanyPermissionListWithOutRelationDto {
  @IsUUID(4)
  partnerCompanyUUID: string;
  @IsEnum(USER_TYPE, { each: true })
  roles: TRole[];
}
export class FindTongPlacePermissionListWithOutRelationDto {
  @IsUUID(4)
  tongPlaceUUID: string;
  @IsEnum(USER_TYPE, { each: true })
  roles: TRole[];
}
