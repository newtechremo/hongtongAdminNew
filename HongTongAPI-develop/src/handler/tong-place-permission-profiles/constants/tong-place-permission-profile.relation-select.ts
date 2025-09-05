import { FileShareTongPlacePermissionProfileWithPKSelect } from './../../file-share-tong-place-permission-profiles/constants/file-share-tong-place-permission-profile.default-select';
import { FindOptionsSelect } from 'typeorm';
import { TongPlacePermissionProfile } from '../entities/tong-place-permission-profile.entity';
import { TongPlacePermissionProfileDefaultSelect } from './tong-place-permission-profile.default-select';
import { TongPlaceDefaultSelect } from '../../tong-places/constants/tong-place.default-select';
import { UserWithoutPasswordSelect } from '../../users/constants/user.default-select';
import { JobTitleDefaultSelect } from '../../job-titles/constants/job-title.default-select';
import { TeamDefaultSelect } from '../../teams/constants/team.default-select';

export const TongPlacePermissionProfileParticipantsSelect: FindOptionsSelect<TongPlacePermissionProfile> =
  {
    ...TongPlacePermissionProfileDefaultSelect,
    tongPlace: TongPlaceDefaultSelect,
    user: UserWithoutPasswordSelect,
  };

export const TongPlacePermissionProfileWithRelationSelect: FindOptionsSelect<TongPlacePermissionProfile> =
  {
    ...TongPlacePermissionProfileDefaultSelect,
    team: TeamDefaultSelect,
    jobTitle: JobTitleDefaultSelect,
  };

export const TongPlacePermissionProfileWithUserTeamJobTitleSelect: FindOptionsSelect<TongPlacePermissionProfile> =
  {
    ...TongPlacePermissionProfileDefaultSelect,
    user: UserWithoutPasswordSelect,
    team: TeamDefaultSelect,
    jobTitle: JobTitleDefaultSelect,
  };

export const TongPlacePermissionProfileWithOutFileRelationSelect: FindOptionsSelect<TongPlacePermissionProfile> =
  {
    ...TongPlacePermissionProfileDefaultSelect,
    tongPlace: TongPlaceDefaultSelect,
    user: UserWithoutPasswordSelect,
    jobTitle: JobTitleDefaultSelect,
    team: TeamDefaultSelect,
  };

export const TongPlacePermissionProfileWithAllRelationSelect: FindOptionsSelect<TongPlacePermissionProfile> =
  {
    ...TongPlacePermissionProfileDefaultSelect,
    tongPlace: TongPlaceDefaultSelect,
    user: UserWithoutPasswordSelect,
    jobTitle: JobTitleDefaultSelect,
    team: TeamDefaultSelect,
    fileShareTongPlacePermissionProfileList:
      FileShareTongPlacePermissionProfileWithPKSelect,
  };
