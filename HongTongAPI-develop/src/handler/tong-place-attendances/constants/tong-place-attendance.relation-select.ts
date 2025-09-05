import { TongPlaceAttendanceDefaultSelect } from './tong-place-attendance.default-select';
import { TongPlaceAttendance } from '../entities/tong-place-attendance.entity';
import { TeamDefaultSelect } from '../../teams/constants/team.default-select';
import { JobTitleDefaultSelect } from '../../job-titles/constants/job-title.default-select';
import { FindOptionsSelect } from 'typeorm';
import { UserWithoutPasswordSelect } from '../../users/constants/user.default-select';
import { UserWithProfileWithOutPasswordSelect } from '../../users/constants/user.relation-select';
import { TongPlaceDefaultSelect } from '../../tong-places/constants/tong-place.default-select';

export const TongPlaceAttendanceWithRelationSelect: FindOptionsSelect<TongPlaceAttendance> =
  {
    ...TongPlaceAttendanceDefaultSelect,
    tongPlace: TongPlaceDefaultSelect,
    user: UserWithProfileWithOutPasswordSelect,
    team: TeamDefaultSelect,
    jobTitle: JobTitleDefaultSelect,
  };

export const TongPlaceAttendanceWithUserTeamJobTitleSelect: FindOptionsSelect<TongPlaceAttendance> =
  {
    ...TongPlaceAttendanceDefaultSelect,
    tongPlace: true,
    user: UserWithoutPasswordSelect,
    team: TeamDefaultSelect,
    jobTitle: JobTitleDefaultSelect,
  };

export const TongPlaceAttendanceAccidentFindSelect: FindOptionsSelect<TongPlaceAttendance> =
  {
    ...TongPlaceAttendanceDefaultSelect,
    tongPlace: true,
    user: UserWithProfileWithOutPasswordSelect,
    jobTitle: JobTitleDefaultSelect,
    team: TeamDefaultSelect,
  };
