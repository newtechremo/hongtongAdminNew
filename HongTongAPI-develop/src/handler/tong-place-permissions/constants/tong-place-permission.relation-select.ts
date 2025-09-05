import { TongPlaceDefaultSelect } from './../../tong-places/constants/tong-place.default-select';
import { FindOptionsSelect } from 'typeorm';
import { TongPlacePermission } from '../entities/tong-place-permission.entity';
import { TongPlacePermissionDefaultSelect } from './tong-place-permission.default-select';
import { JobTitleDefaultSelect } from '../../job-titles/constants/job-title.default-select';
import { TeamDefaultSelect } from '../../teams/constants/team.default-select';
import { UserWithProfileWithOutPasswordSelect } from '../../users/constants/user.relation-select';

export const TongPlacePermissionWithTongPlaceSelect: FindOptionsSelect<TongPlacePermission> =
  {
    uuid: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    state: true,
    role: true,
    tongPlace: TongPlaceDefaultSelect,
  };
export const TongPlacePermissionFindTongPlacePermissionListSelect: FindOptionsSelect<TongPlacePermission> =
  {
    ...TongPlacePermissionDefaultSelect,
    tongPlace: TongPlaceDefaultSelect,
    user: UserWithProfileWithOutPasswordSelect,
    provider: UserWithProfileWithOutPasswordSelect,
    jobTitle: JobTitleDefaultSelect,
    team: TeamDefaultSelect,
  };
export const TongPlacePermissionFindTongPlacePermissionForSendInitStateSelect: FindOptionsSelect<TongPlacePermission> =
  {
    ...TongPlacePermissionDefaultSelect,
    user: UserWithProfileWithOutPasswordSelect,
  };
